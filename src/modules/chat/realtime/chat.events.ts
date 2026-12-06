import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/interface";
import { ChatService, chatService } from "../chat.service";
import { realtimeService, RealtimeService } from "../../../common/service";

export class ChatEvent {
    private chatService: ChatService;
    private realtimeService: RealtimeService;
    constructor() {
        this.chatService = chatService;
        this.realtimeService = realtimeService;
    }
    sendMessage = async (data: any, socket: IAuthSocket, io: Server) => {
        try {
            console.log({ data });
            const message = await this.chatService.sendMessage(data,socket.data.user)
            const senderIds = await this.realtimeService.getSockets({userId:socket.data.user._id})
            const destIds = await this.realtimeService.getSockets({userId:data.sendTo})
            if(senderIds?.length){
                io.to(senderIds).emit("successMessage",data)
            }
            if(destIds?.length){
                socket.to(destIds).emit("newMessage",{content:data.content,from:socket.data.user})
            }
        } catch (error) {
            socket.emit("custom_error", error)
        }
    };
}

export const chatEvent = new ChatEvent();