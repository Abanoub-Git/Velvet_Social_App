//user event da hn3tbro aw k2no alrouter / alcontroller bta3 alsocket io 

import { Server } from "socket.io";
import { IAuthSocket } from "../../../common/interface";
import { userService, UserService } from "../user.service";

export class UserEvent {
    private userService : UserService
    constructor() {
        this.userService = userService
    }

    profile = async (data: any, socket: IAuthSocket, io: Server) => {
        try {
            // console.log({ data });
            const user = await this.userService.getUserProfile({userId: socket.data.user._id.toString()})
            io.emit("profile", user);
        } catch (error) {
            socket.emit("custom_error", error); //w n3ml on 3la custome_error f FE
        }
    };
    
}

export const userEvent = new UserEvent();