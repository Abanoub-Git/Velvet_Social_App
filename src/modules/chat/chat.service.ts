import { ChatTypeEnum } from "../../common/enum";
import { ForbiddenException, NotfoundException } from "../../common/exception";
import { IChat, IMessage, IPaginate } from "../../common/interface";
import { ChatRepository, MessageRepository, UserRepository } from "../../common/repository";
import { CloudService } from "../../common/service";
import { IFile } from "../../common/types";
import { HMessage, HUser } from "../../DB/model";
import { ListDto } from "../post/dto/post.dto";

export class ChatService {
    private chatRepository: ChatRepository
    private messageRepository: MessageRepository
    private userRepository: UserRepository
    private cloudService: CloudService
    constructor() {
        this.chatRepository = new ChatRepository()
        this.messageRepository = new MessageRepository()
        this.userRepository = new UserRepository()
        this.cloudService = new CloudService()
    }


    async sendMessage({ sendTo, content }: { sendTo: string, content: string }, user: HUser): Promise<IMessage> {
        const friend = await this.userRepository.findOne({
            filter: {
                _id: sendTo,
                friends: { $elemMatch: { $eq: user._id } }
            }
        })
        if (!friend) {
            throw new NotfoundException("invalid friend account")
        }
        let chat = await this.chatRepository.findOne({
            filter: {
                participants: { $all: [friend._id, user._id] },
                type: ChatTypeEnum.INDIVIDUAL
            }
        })
        if (!chat) {
            chat = await this.chatRepository.createOne({
                data: {
                    participants: [friend._id, user._id],
                    createdBy: user._id,
                    type: ChatTypeEnum.INDIVIDUAL
                }
            })
        }
        const message = await this.messageRepository.createOne({
            data: {
                chatId: chat._id,
                content,
                createdBy: user._id
            }
        })
        return message.toJSON()
    }



    async getOvoChat({ friendId, page, limit }: ListDto['query'] & { friendId: string }, user: HUser): Promise<IPaginate<HMessage>> {
        let chat = await this.chatRepository.findOne({
            filter: {
                participants: { $all: [friendId, user._id] },
                type: ChatTypeEnum.INDIVIDUAL
            }
        })
        if (!chat) {
            throw new NotfoundException("invalid chat")
        }
        return await this.messageRepository.paginate({
            filter: {
                chatId: chat._id
            },
            options: {
                populate: [{
                    path: "createdBy",
                }],
                sort: {
                    createdAt: -1
                }
            },
            page,
            limit
        })
    }


    async createChattingGroup(user: HUser, { groupName, participants }: { participants: string[], groupName: string }, file?: IFile): Promise<IChat> {
        if ((await this.userRepository.find({
            filter: { _id: { $in: participants }, friends: { $elemMatch: { $eq: user._id } } }
        })).length != participants.length) {
            throw new NotfoundException("invalid participants")
        }
        const chatGroup = await this.chatRepository.createOne({
            data: {
                participants: [...participants, user._id],
                createdBy: user._id,
                groupImage: file ? await this.cloudService.uploadAsset({ file }) : undefined,
                groupName,
                type: ChatTypeEnum.GROUP
            }
        })
        return chatGroup.toJSON()
    }


    async join_room(roomId: string, user: HUser) {
        const chat = await this.chatRepository.findOne({
            filter: {
                _id: roomId,
                participants: { $elemMatch: { $eq: user._id } }
            }
        })
        if (!chat) {
            throw new ForbiddenException("You are not allowed to join this room")
        }
    }


    async sendGroupMessage({ groupId, content }: { groupId: string, content: string }, user: HUser): Promise<IMessage> {
      
        let chat = await this.chatRepository.findOne({
            filter: {
                _id:groupId,
                participants: { $elemMatch: {$eq:user._id} },
                type: ChatTypeEnum.GROUP
            }
        })
        if (!chat) {
            throw new ForbiddenException("invalid chatting group")
        }
        const message = await this.messageRepository.createOne({
            data: {
                chatId: chat._id,
                content,
                createdBy: user._id
            }
        })
        return message.toJSON()
    }


    async getOvmChat({ groupId, page, limit }: ListDto['query'] & { groupId: string }, user: HUser): Promise<IPaginate<HMessage>> {
        let chat = await this.chatRepository.findOne({
            filter: {
                _id:groupId,
                participants: { $elemMatch:{$eq:user._id} },
                type: ChatTypeEnum.GROUP
            }
        })
        if (!chat) {
            throw new NotfoundException("invalid chat")
        }
        return await this.messageRepository.paginate({
            filter: {
                chatId: chat._id
            },
            options: {
                populate: [{
                    path: "createdBy",
                }],
                sort: {
                    createdAt: -1
                }
            },
            page,
            limit
        })
    }

}

export const chatService = new ChatService()