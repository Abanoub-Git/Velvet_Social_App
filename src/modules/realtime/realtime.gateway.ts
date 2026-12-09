import { Server as HttpServerType } from "http";
import { Server } from "socket.io";
import { realtimeService, RealtimeService, tokenService, TokenService } from "../../common/service";
import { UnauthorizedException } from "../../common/exception";
import { IAuthSocket } from "../../common/interface";
import { userGateway } from "../user";
import { chatGateway } from "../chat";

export class RealtimeGateway {
    private io!: Server;
    private readonly tokenService: TokenService
    public readonly realtimeService: RealtimeService
    constructor() {
        this.tokenService = tokenService
        this.realtimeService = realtimeService
    }

    getIo(){
        return this.io
    }

    authentication = async (socket: IAuthSocket, next: Function) => {
        try {
            const authorization = socket.handshake.auth?.authorization ?? socket.handshake.headers?.authorization;
            if (!authorization) { throw new UnauthorizedException(); }
            socket.data = await this.tokenService.decodeToken({ authorization });
            // console.log({ userId: socket.data.user._id, SID: socket.id });
            await this.realtimeService.addSocket({ userId: socket.data.user._id, socket: socket.id })
            next();
        } catch (error) {
            next(error);
        }
    }

    disconnect = async (socket: IAuthSocket) => {
        // console.log({ disconnect: socket.id, userID: socket.data.user._id });
        await this.realtimeService.removeSocket({ userId: socket.data.user._id, socket: socket.id })
        const connectedSockets = await this.realtimeService.getSockets({ userId: socket.data.user._id }) ?? []
        if (!connectedSockets?.length) {
            this.io.emit("offline", { userId: socket.data.user._id })
        }//yro7 rai7 alFE shail alstatus al5adra y7ot soda
    }


    initializeIo(httpServer: HttpServerType) {
        this.io = new Server(httpServer, { cors: { origin: "*" } });
        this.io.of("/").use(this.authentication);
        this.io.on("connection", async (socket: IAuthSocket) => {
            userGateway.registerEvents(socket,this.io),
            chatGateway.registerEvents(socket,this.io)
            socket.on("disconnect",async()=>{
                await this.disconnect(socket)
            })
        });
    }
}

export const realtimeGateway = new RealtimeGateway()


