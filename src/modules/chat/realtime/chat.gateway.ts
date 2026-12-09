
import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/interface";
import { ChatEvent, chatEvent } from "./chat.events";

export class ChatGateway {
    private readonly chatEvent: ChatEvent;
    constructor() {
        this.chatEvent = chatEvent;
    }

    registerEvents = (socket: IAuthSocket, io: Server) => {
        socket.on("sendMessage", async (data) => {await this.chatEvent.sendMessage(data, socket, io);});
        socket.on("join_room", async (data) => {await this.chatEvent.join_room(data, socket, io);});
        socket.on("sendGroupMessage", async (data) => {await this.chatEvent.sendGroupMessage(data, socket, io);});
    };
}

export const chatGateway = new ChatGateway();
