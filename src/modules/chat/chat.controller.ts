import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, uploadMiddleware } from "../../middleware";
import { IChat, IMessage, IPaginate, IResponse } from "../../common/interface";
import { ListDto } from "../post/dto/post.dto";
import { chatService } from "./chat.service";
import { fileValidation, localFileUpload } from "../../common/utils/multer";
import { IFile } from "../../common/types";

const router = Router();

router.get("/",
    authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPaginate<IMessage>>> => {
            const result = await chatService.getOvoChat(req.query as unknown as ListDto["query"] & { friendId: string }, req.user);
            return { data: result }
        }
    )
)


router.get("/group",
    authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPaginate<IMessage>>> => {
            const result = await chatService.getOvmChat(req.query as unknown as ListDto["query"] & { groupId: string }, req.user);
            return { data: result }
        }
    )
)

router.post("/group",authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({}).single("attachment"),
        validation: fileValidation.image,
        isRequired: false
    }),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IChat>> => {
            const chat = await chatService.createChattingGroup(req.user, req.body, req.file as IFile);
            return { status: 201, data: chat }
        }
    )
)

export default router;