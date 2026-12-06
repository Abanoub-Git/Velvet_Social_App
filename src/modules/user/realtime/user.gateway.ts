import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/interface";
import { userEvent, UserEvent } from "./user.events";

export class UserGateway {
    private readonly userEvent : UserEvent
    constructor() {
        this.userEvent = userEvent
    }

    registerEvents = (socket: IAuthSocket, io: Server) => {
        socket.on("profile",async (data) => {
                await this.userEvent.profile(data , socket , io)
            }
        );
    };
    
}

export const userGateway = new UserGateway();