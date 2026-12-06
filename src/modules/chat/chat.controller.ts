import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter } from "../../middleware";
import { IResponse, IUser } from "../../common/interface";

const router = Router();

// router.get("/",authentication(),responseFormatter(
//         async (req: Request,res: Response,next: NextFunction): Promise<IResponse<{ user: IUser }>> => {
//             const user = await userService.profile(req.user);
//             return { data: { user } };
//         }
//     )
// );

export default router;