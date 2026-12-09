import mongoose, { HydratedDocument } from "mongoose"
import { ChatTypeEnum, FriendRequestEnum, LogoutEnum } from "../../common/enum"
import { ConflictException, NotfoundException } from "../../common/exception"
import { ChatRepository, FriendRequestRepository, UserRepository } from "../../common/repository"
import { cacheService, CacheService, JwtPayloadType, tokenService, TokenService, CloudService, cloudService, notificationService, NotificationService } from "../../common/service"
import { ACCESS_TOKEN_EXPIRES_IN } from "../../config"
import { HUser } from "../../DB/model"
import { IChat, IFriendRequest, IUser } from "../../common/interface"
import { IFile } from "../../common/types/multer.types.js"
import { AcceptFriendRequestDto, SendFriendRequestDto, UnfollowUserDto } from "./dto/user.dto"
import { toObjectId } from "../../common/utils"

export class UserService {
    private readonly tokenService: TokenService
    private readonly userRepository: UserRepository
    private readonly cacheService: CacheService
    private readonly cloudService: CloudService
    private readonly chatRepository: ChatRepository
    private readonly notificationService: NotificationService
    private readonly friendRequestRepository: FriendRequestRepository
    constructor() {
        this.tokenService = tokenService
        this.userRepository = new UserRepository()
        this.cacheService = cacheService
        this.cloudService = cloudService
        this.chatRepository = new ChatRepository()
        this.notificationService = notificationService
        this.friendRequestRepository = new FriendRequestRepository()
    }



    async getUserProfile({ userId }: { userId: string }): Promise<{ user: IUser, groups: IChat[] }> {
        const user = await this.userRepository.findById({ id: toObjectId(userId) });
        if (!user) {
            throw new NotfoundException("User not found");
        }
        const groups = await this.chatRepository.find({
            filter: {
                participants: { $elemMatch: { $eq: user._id } },
                type: ChatTypeEnum.GROUP
            }
        });
        await user.populate([{ path: "friends" }]);
        return { user: user.toJSON(), groups }
    }




    // UPLOAD NORMAL AWS 
    async profileImage(file: IFile, user: HUser): Promise<IUser> {
        const oldImage = user.image
        const { Key } = await this.cloudService.uploadLargeAsset({ file, path: `User/${user._id.toString()}/profile` });
        user.image = Key as string;
        await user.save();
        if (oldImage?.length) {
            await this.cloudService.deleteAsset({ Key: oldImage })
        }
        // await this.cloudService.deleteFolderByPrefix({Prefix:`User/${user._id.toString()}`}) //da byms7 m3 alrun 3latol
        return user.toJSON();
    }



    async profileCoverImages(files: IFile[], user: HUser): Promise<IUser> {
        const oldCover = user.coverImage || []
        user.coverImage = await this.cloudService.uploadAssets({ files, path: `User/${user._id.toString()}/profile/cover` });
        await user.save();
        if (oldCover?.length) {
            await this.cloudService.deleteAssets({ Keys: oldCover })
        }
        return user.toJSON();
    }



    async rotateToken(payload: JwtPayloadType, user: HUser, issuer: string, { FCM }: { FCM?: string } = {}) {
        const accessExpiresIn = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000
        const currentTime = Date.now() + (30 * 60000)
        if (currentTime < accessExpiresIn) {
            throw new ConflictException("Sorry we cannot create new login credentials while current access token still within valid time range")
        }
        const data = await this.tokenService.createLoginCredentials({ user, issuer })
        await this.tokenService.createRevokeToken({ payload, user })
        if (FCM) {
            await this.notificationService.removeFCM({ userId: payload.sub, FCM });
        }
        return data
    }


    async logout(payload: JwtPayloadType, user: HUser, { action = LogoutEnum.DEVICE, FCM }: { action?: LogoutEnum, FCM?: string } = {}) {
        switch (action) {
            case LogoutEnum.ALL:
                user.changeCredentialsTime = new Date();
                await user.save();
                await this.cacheService.del({ key: await this.cacheService.keys({ prefix: this.tokenService.userBaseRevokeTokenKey({ userId: payload.sub }) }) });
                await this.notificationService.removeFCMUser({ userId: payload.sub });
                break;
            default:
                await this.tokenService.createRevokeToken({ payload, user });
                if (FCM) {
                    await this.notificationService.removeFCM({ userId: payload.sub, FCM });
                }
                break;
        }
        return;
    }


    async sendFriendRequest({ receiverId, note }: SendFriendRequestDto, user: HUser): Promise<IFriendRequest> {
        if (receiverId.toString() == user._id.toString()) {
            throw new ConflictException("You can not send friend request to yourself !!")
        }
        const receiver = await this.userRepository.findOne({
            filter: { _id: receiverId }
        })
        if (!receiver) {
            throw new NotfoundException("Invalid receiver account")
        }
        const checkRequestDuplicate = await this.friendRequestRepository.findOne({
            filter: {
                senderId: { $in: [user._id, receiverId] },
                receiverId: { $in: [user._id, receiverId] }
            }
        })
        if (checkRequestDuplicate) {
            throw new ConflictException("Request already exist")
        }
        const request = await this.friendRequestRepository.create({
            data: {
                senderId: user._id,
                receiverId: receiver._id,
                note
            }
        })
        return request.toJSON()
    }


    async acceptFriendRequest({ friendRequestId }: AcceptFriendRequestDto, user: HUser): Promise<IFriendRequest> {
        const request = await this.friendRequestRepository.findOneAndUpdate({
            filter: {
                _id: friendRequestId,
                status: FriendRequestEnum.PENDING,
                receiverId: user._id
            },
            update: {
                status: FriendRequestEnum.ACCEPTED
            }
        })
        if (!request) {
            throw new NotfoundException("Invalid request")
        }
        //3shan aletnen ysht8lo swa kda alsender hyob2a 3ndo alrec as friend w al3ks 
        await Promise.all([
            this.userRepository.updateOne({
                filter: { _id: request.senderId },
                update: {
                    $addToSet: { friends: request.receiverId }
                }
            }),
            this.userRepository.updateOne({
                filter: { _id: request.receiverId },
                update: {
                    $addToSet: { friends: request.senderId }
                }
            })
        ])
        return request.toJSON()
    }


    async cancelFriendRequest({ friendRequestId }: AcceptFriendRequestDto, user: HUser): Promise<IFriendRequest> {
        const request = await this.friendRequestRepository.findOneAndDelete({
            filter: {
                _id: friendRequestId,
                status: FriendRequestEnum.PENDING,
                $or: [{ senderId: user._id }, { receiverId: user._id }]
            },
        })
        if (!request) {
            throw new NotfoundException("Invalid request")
        }
        return request.toJSON()
    }


    async unfollowUser({ userId }: UnfollowUserDto, user: HUser): Promise<{ message: string }> {
        if (userId.toString() === user._id.toString()) {
            throw new ConflictException("You cannot unfollow or remove yourself")
        }
        const targetUser = await this.userRepository.findById({ id: toObjectId(userId) })
        if (!targetUser) {
            throw new NotfoundException("User not found")
        }
        const isFriend = user.friends?.some((f: any) => f.toString() === userId.toString())
        if (!isFriend) {
            throw new NotfoundException("Friendship does not exist")
        }
        await Promise.all([
            this.userRepository.updateOne({
                filter: { _id: user._id },
                update: {
                    $pull: { friends: toObjectId(userId) }
                }
            }),
            this.userRepository.updateOne({
                filter: { _id: toObjectId(userId) },
                update: {
                    $pull: { friends: user._id }
                }
            }),
            this.friendRequestRepository.deleteMany({
                filter: {
                    $or: [
                        { senderId: user._id, receiverId: toObjectId(userId) },
                        { senderId: toObjectId(userId), receiverId: user._id }
                    ]
                }
            })
        ])
        return { message: "Friend removed successfully" }
    }


    async searchUsers(query: string, currentUserId: mongoose.Types.ObjectId, page: number = 1, limit: number = 10) {
        const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const searchRegex = new RegExp(escapedQuery, "i");
        const filter = {
            _id: { $ne: currentUserId },
            $or: [
                { firstName: searchRegex },
                { lastName: searchRegex },
                {
                    $expr: {
                        $regexMatch: {
                            input: { $concat: ["$firstName", " ", "$lastName"] },
                            regex: escapedQuery,
                            options: "i"
                        }
                    }
                },
            ]
        };
        const result = await this.userRepository.paginate({
            filter, page, limit,
            options: {
                select: "firstName lastName email image gender profileVisibility",
            }
        });
        return result;
    }


    async getSuggestions(currentUser: HydratedDocument<IUser>, page: number = 1, limit: number = 10) {
        const followingIds = currentUser.friends || [];
        const excludeIds = [currentUser._id, ...followingIds];
        const filter = {
            _id: { $nin: excludeIds },
        };
        const result = await this.userRepository.paginate({
            filter, page, limit,
            options: {
                select: "firstName lastName email image gender profileVisibility",
            }
        });
        return result;
    }


    async getSettings(user: HydratedDocument<IUser>) {
        const account = await this.userRepository.findById({
            id: user._id,
            projection: { email: 1, firstName: 1, lastName: 1, gender: 1, phone: 1, DOB: 1, twoStepVerification: 1, profileVisibility: 1, provider: 1 },
            options: { lean: false }
        });
        if (!account) throw new NotfoundException("User not found");
        return account;
    }


    async updateSettings(user: HydratedDocument<IUser>, data: {
        profileVisibility?: number;
    }) {
        const updated = await this.userRepository.findByIdAndUpdate({
            id: user._id,
            update: { $set: data },
            options: { projection: { email: 1, firstName: 1, lastName: 1, gender: 1, phone: 1, DOB: 1, twoStepVerification: 1, profileVisibility: 1, provider: 1 } }
        });
        if (!updated) throw new NotfoundException("User not found");
        return updated;
    }
}


export const userService = new UserService()