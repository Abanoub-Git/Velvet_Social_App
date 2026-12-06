import { ChatTypeEnum } from "../../common/enum";
import { NotfoundException } from "../../common/exception";
import { IMessage } from "../../common/interface";
import { ChatRepository, MessageRepository, UserRepository } from "../../common/repository";
import { HUser } from "../../DB/model";

export class ChatService {
    private chatRepository: ChatRepository
    private messageRepository: MessageRepository
    private userRepository: UserRepository
    constructor() {
        this.chatRepository = new ChatRepository()
        this.messageRepository = new MessageRepository()
        this.userRepository = new UserRepository()
    }


    async sendMessage({ sendTo, content }: { sendTo: string, content: string }, user: HUser):Promise<IMessage> {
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
                createdBy:user._id
            }
        })
        return message.toJSON()
    }
}

export const chatService = new ChatService()