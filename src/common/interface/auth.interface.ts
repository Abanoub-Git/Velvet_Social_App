import { Socket } from "socket.io";
import { HUser } from "../../DB/model";
import { JwtPayloadType } from "../service";

export interface IAuth {
    user: HUser;
    payload: JwtPayloadType;
}

export interface IAuthSocket extends Socket {
    data: IAuth;
}

//3mlnah 3shan ama a3ml socket.data. fa ykml m3aya ==> socket.data.user._id