import { HydratedDocument } from "mongoose";
import { BadRequestException, ForbiddenException, NotfoundException } from "../../common/exception";
import { IPaginate, IPost } from "../../common/interface";
import { CommentRepository, NotificationRepository, PostRepository, UserRepository } from "../../common/repository";
import { CloudService, cloudService } from "../../common/service";
import { IFile } from "../../common/types/multer.types.js";
import { createOtp, toObjectId } from "../../common/utils";
import { HPost, HUser } from "../../DB/model";
import { CreatePostDto, DeletePostDto, ListDto, ReactDto, UpdatePostDto } from "./dto/post.dto";
import { NotificationTypeEnum, PrivacyEnum } from "../../common/enum";
import { notificationAppService } from "../notification/notification.service";

export class PostService {
    private readonly postRepository: PostRepository;
    private readonly userRepository: UserRepository;
    private readonly commentRepository: CommentRepository;
    private readonly notificationRepository: NotificationRepository;
    private readonly cloudService: CloudService;

    constructor() {
        this.userRepository = new UserRepository();
        this.postRepository = new PostRepository();
        this.commentRepository = new CommentRepository();
        this.notificationRepository = new NotificationRepository();
        this.cloudService = cloudService;
    }


    async getPost(postId: string, user: HUser):Promise<HPost> {
        const post = await this.postRepository.findOne({
            filter: { _id: postId, ...this.getPrivacy(user) }
        })
        if (!post) {
            throw new NotfoundException("Invalid post")
        }
        return post
    }


    //3shan hnst5dmha f aktr mn 7ta (posts visiblity - likes)
    getPrivacy(user:HUser){
        return {
            $or: [
                { privacy: PrivacyEnum.PUBLIC },
                { privacy: PrivacyEnum.ONLY_ME, createdBy: user._id },
                { privacy: PrivacyEnum.FRIENDS, createdBy: { $in: [user._id, ...user.friends] } },
            ]
        }
    }


    async list(user: HUser, { limit, page, search }: ListDto["query"]): Promise<IPaginate<IPost>> {
        return await this.postRepository.paginate({
            filter: {
                ...this.getPrivacy(user)
            },
            //kda ali hyzhr comment wa7da b reply w alreply 3leha reply
            options:{
                populate:[{
                    path:"comments" , 
                    match: {commentId: {$exists:false}},//3shan migbsh alreply as eno comment
                    populate:[{path:"replies",populate:[{path:"replies"}] }] 
                }]
            },
            page,
            limit
        })
    }


    async getSinglePost({ postId }: { postId: string }): Promise<HydratedDocument<IPost>> {
        const post = await this.postRepository.findById({
            id: toObjectId(postId),
        });
        if (!post) {
            throw new NotfoundException("Post not found");
        }
        return post;
    }


    async createPost({allowShare,privacy,content,mentions,}: CreatePostDto["body"],user: HUser,files: IFile[]=[]): Promise<IPost> {
        let folderId = createOtp() 
        let attachments: string[] = [];
        if (mentions?.length &&(await this.userRepository.find({filter: { _id: { $in: mentions } },})).length !== mentions.length){
            throw new NotfoundException("Some of mentioned account not exist");
        }
        if (files?.length) {
            attachments = await this.cloudService.uploadAssets({
            files,
            path: `Post/${folderId}`,
            });
        }
        const post = await this.postRepository.createOne({
            data: {folderId,content,attachments,allowShare,createBy: user._id,privacy,mentions,},
        });
        if (mentions?.length) {
            const recipientIds = Array.from(new Set(mentions.map((m: any) => m.toString())))
                .filter(id => id !== user._id.toString());
            if (recipientIds.length) {
                await notificationAppService.createNotification({
                    recipient_ids: recipientIds,
                    type: NotificationTypeEnum.POST,
                    target_id: post._id.toString(),
                    title: "New Mention",
                    body: `${user.username || user.firstName} mentioned you in a post`,
                }, user);
            }
        }
        return post;
    }


    async updatePost({postId}:UpdatePostDto['params'],{removeAttachments=[],removeMentions=[],allowShare,privacy,content,mentions=[]}: UpdatePostDto["body"],user: HUser,files: IFile[]=[]): Promise<IPost> {
        if (mentions?.length &&(await this.userRepository.find({filter: { _id: { $in: mentions } },})).length !== mentions.length){
            throw new NotfoundException("Some of mentioned account not exist");
        }
        const post = await this.postRepository.findOne({
            filter: { _id: postId, createdBy: user._id }
        })
        if (!post) {
            throw new NotfoundException("Invalid postId")
        }
        removeAttachments = removeAttachments.filter(ele => post.attachments.includes(ele))
        const postAttachmentsLength = post.attachments.length + files.length - removeAttachments.length
        if (postAttachmentsLength > 3) {
            throw new BadRequestException("post cannot hold more than 3 files")
        }
        const postContent = content ?? post.content
        if (!postContent?.length && postAttachmentsLength < 1) {
            throw new BadRequestException("post cannot be empty")
        }
        let newAttachments: string[] = [];
        if (files.length) {
        newAttachments = await this.cloudService.uploadAssets({ files, path: `Post/${post.folderId}` })
        }
        const uPost = await this.postRepository.findOneAndUpdate({
            filter: { _id: postId, createdBy: user._id },
            update: [
                {
                    $set:{   
                        content: postContent,
                        allowShare: allowShare ?? post.allowShare,
                        privacy: privacy ?? post.privacy,
                        mentions: {
                            $setUnion:[
                                {
                                    $setDifference:[
                                        "$mentions",
                                        removeMentions.map(ele=>toObjectId(ele))
                                    ]
                                },
                                mentions.map(ele=>toObjectId(ele))
                            ]
                        },
                        attachments: {
                            $setUnion:[
                                {
                                    $setDifference:[
                                        "$attachments",
                                        removeAttachments
                                    ]
                                },
                                newAttachments
                            ]
                        }
                    }
                }
            ]
        })
        //3shan law mafish post asln yms7 alfiles ali etrf3t 3alfadi di
        if (!uPost) {
            if (newAttachments?.length) {
                await this.cloudService.deleteAssets({ Keys: newAttachments })
            }
            throw new NotfoundException("Invalid post")
        }
        if (removeAttachments?.length) {
            await this.cloudService.deleteAssets({ Keys: removeAttachments })
        }
        const oldMentionsSet = new Set((post.mentions || []).map((m: any) => m.toString()));
        const newMentionIds = Array.from(new Set((mentions || []).map((m: any) => m.toString())))
            .filter(id => !oldMentionsSet.has(id) && id !== user._id.toString());
        if (newMentionIds.length) {
            await notificationAppService.createNotification({
                recipient_ids: newMentionIds,
                type: NotificationTypeEnum.POST,
                target_id: uPost._id.toString(),
                title: "New Mention",
                body: `${user.username || user.firstName} mentioned you in a post`,
            }, user);
        }
        return uPost

    }


    async deletePost({ postId }: DeletePostDto["params"], user: HUser): Promise<{ message: string }> {
        const post = await this.postRepository.findById({ id: toObjectId(postId) });
        if (!post) {
            throw new NotfoundException("Post not found");
        }
        const isPostOwner = (post.createBy as any)?._id?.toString() === user._id.toString() || post.createBy?.toString() === user._id.toString() || (post as any).createdBy?.toString() === user._id.toString();
        if (!isPostOwner) {
            throw new ForbiddenException("Only the post owner can delete their post");
        }

        // Find all comments belonging to this post
        const comments = await this.commentRepository.find({ filter: { postId: post._id } });
        const commentIds = comments.map(c => c._id);
        const commentKeys = comments.flatMap(c => c.attachments || []);
        const postKeys = post.attachments || [];
        const allKeys = [...postKeys, ...commentKeys];

        // Delete post and comments from DB
        await this.postRepository.deleteOne({ filter: { _id: post._id } });
        if (commentIds.length) {
            await this.commentRepository.deleteMany({ filter: { _id: { $in: commentIds } } });
        }

        // Delete all cloud storage files under this post folder
        if (allKeys.length) {
            await this.cloudService.deleteAssets({ Keys: allKeys });
        }
        await this.cloudService.deleteFolderByPrefix({ Prefix: `Post/${post.folderId}` });

        // Delete notifications related to post and its comments
        const targetIdsToDelete = [post._id, ...commentIds];
        await this.notificationRepository.deleteMany({
            filter: { target_id: { $in: targetIdsToDelete } }
        });

        return { message: "Post and associated data deleted successfully" };
    }


    async react(user: HUser, { postId }: ReactDto["params"], { emoji }: ReactDto["body"]):Promise<IPost> {
          const post = await this.postRepository.findOneAndUpdate({
            filter: {
                _id: postId,
                ...this.getPrivacy(user)
            },
            update: [
                {
                    $set: {
                        reactions: {
                            $let: {
                                vars: {
                                    userReactions: {
                                        $filter: {
                                            input: "$reactions",
                                            as: "item",
                                            cond: {
                                                $eq: ["$$item.createdBy", user._id]
                                            }
                                        }
                                    }
                                },

                                in: {
                                    //check if already exist
                                    $cond: [
                                        { $gt: [{ $size: "$$userReactions" }, 0] },
                                        //if exist 
                                        {
                                            $cond: [
                                                {
                                                    $eq: [
                                                        { $first: "$$userReactions.emoji" },
                                                        emoji
                                                    ]
                                                },

                                                //if same reaction remove 
                                                {
                                                    $filter: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        cond: { $ne: ["$$item.createdBy", user._id] } //mafish $ 3shan da condition mobashr
                                                    }
                                                },

                                                //else change reaction
                                                {
                                                    $map: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        in: {
                                                            $cond: [
                                                                {
                                                                    $eq: ["$$item.createdBy", user._id],
                                                                },
                                                                {
                                                                    $mergeObjects: [

                                                                        "$$item",
                                                                        {
                                                                            emoji,
                                                                            updatedAt: "$$NOW"
                                                                        }

                                                                    ],
                                                                },
                                                                "$$item"
                                                            ]
                                                        }
                                                    }
                                                }
                                            ]
                                        },
                                        //else not
                                        {
                                            $concatArrays: [
                                                "$reactions",
                                                [{
                                                    createdBy: user._id,
                                                    emoji,
                                                    createdAt: "$$NOW",
                                                    updatedAt: "$$NOW"
                                                }]
                                            ]
                                        }
                                    ],
                                }
                            }
                        }
                    }
                }
            ]
        })

        if (!post) {
            throw new NotfoundException("Fail to find this post")
        }
        return post.toJSON()
    }


}

export const postService = new PostService();




