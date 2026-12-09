import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/interface";
import { ChatService, chatService } from "../chat.service";
import { realtimeService, RealtimeService } from "../../../common/service";
import { SocketValidation } from "../../../middleware";
import { sendMessage } from "../chat.validation";
import { SocketAuthorization } from "../../../common/utils";
import { RoleEnum } from "../../../common/enum";

export class ChatEvent {
    private chatService: ChatService;
    private realtimeService: RealtimeService;
    constructor() {
        this.chatService = chatService;
        this.realtimeService = realtimeService;
    }


    sendMessage = async (data: any, socket: IAuthSocket, io: Server) => {
        try {
            await SocketAuthorization(RoleEnum.USER,socket.data.user)
            // console.log({ data });
            const validationResult = await SocketValidation(sendMessage,data,socket)
            const message = await this.chatService.sendMessage(validationResult, socket.data.user)
            const senderIds = await this.realtimeService.getSockets({ userId: socket.data.user._id })
            const destIds = await this.realtimeService.getSockets({ userId: data.sendTo })
            if (senderIds?.length) {
                io.to(senderIds).emit("successMessage", data)
            }
            if (destIds?.length) {
                socket.to(destIds).emit("newMessage", { content: data.content, from: socket.data.user })
            }
        } catch (error) {
            socket.emit("custom_error", error)
        }
    };


    join_room = async ({ roomId }: { roomId: string }, socket: IAuthSocket, io: Server) => {
        try {
            const message = await this.chatService.join_room(roomId, socket.data.user)
            socket.join(roomId)
        } catch (error) {
            socket.emit("custom_error", error)
        }
    };


    sendGroupMessage = async ({ content, groupId }: { content: string, groupId: string }, socket: IAuthSocket, io: Server) => {
        try {
            await this.chatService.sendGroupMessage({ content, groupId }, socket.data.user);
            socket.emit("successMessage", { content, groupId });
            socket.to(groupId).emit("newMessage", { content, from: socket.data.user, groupId });
        } catch (error) {
            socket.emit("custom_error", { message: error instanceof Error ? error.message : "Something went wrong" });
        }
    };

}

export const chatEvent = new ChatEvent();