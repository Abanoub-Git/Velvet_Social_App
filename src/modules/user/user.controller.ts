import { NextFunction, Request, Response, Router } from "express";
import { authentication, responseFormatter, uploadMiddleware, validation } from "../../middleware";
import { userService } from "./user.service";
import { getIssuer } from "../../common/utils";
import { TokenTypeEnum } from "../../common/enum";
import { fileValidation, localFileUpload } from "../../common/utils/multer";
import * as validators from './user.validation';
import { IFriendRequest, IResponse, IUser } from "../../common/interface";
import { IFile } from "../../common/types/multer.types.js";
import { AcceptFriendRequestDto } from "./dto/user.dto";

const router = Router({ caseSensitive: true, strict: true });


router.get("/", authentication(), responseFormatter(
    async (req: Request, res: Response, next: NextFunction) => {
        return { data: req.user };
    }
));


//UPLOAD WITH PRE-SIGNED & LAMBDA
// router.patch("/profile-image",authentication(),
//     responseFormatter(
//         async (req: Request, res: Response, next: NextFunction): Promise<IResponse<string>> => {
//             const url = await userService.profileImage(req.body, req.user);
//             return { data: url };
//         }
//     )
// );


// UPLOAD NORMAL AWS 


router.patch("/profile-image",authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({}).single("attachment"),
        validation: fileValidation.image,
        customPath: "User"
    }),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
            const account = await userService.profileImage(req.file as IFile, req.user);
            return { data: account };
        }
    )
);



router.patch("/profile-cover-image",authentication(),
    uploadMiddleware({
        multerMiddleware: localFileUpload({}).array("attachments", 3),
        validation: fileValidation.image,
        customPath: "User"
    }),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IUser>> => {
            const account = await userService.profileCoverImages( req.files as IFile[], req.user);
            return { data: account };
        }
    )
);



router.post("/rotate-token", authentication(TokenTypeEnum.REFRESH), validation(validators.rotateToken),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction) => {
            const data = await userService.rotateToken(req.payload, req.user, getIssuer(req), req.body);
            return data;
        }
    )
);

router.post("/logout", authentication(), validation(validators.logout),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction) => {
            const data = await userService.logout(req.payload, req.user, req.body);
            return data;
        }
    )
);



router.post("/send-friend-request",authentication(),
    validation(validators.sendFriendRequest),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IFriendRequest>> => {
            const request = await userService.sendFriendRequest(req.body, req.user)
            return { data: request }
        }
    )
)

//lazm alreceiever howa ali y3ml accept
router.patch("/accept-friend-request/:friendRequestId",authentication(),
    validation(validators.acceptFriendRequest),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IFriendRequest>> => {
            const request = await userService.acceptFriendRequest(req.params as AcceptFriendRequestDto, req.user)
            return { data: request }
        }
    )
)


//byshilo mn aldatabase asln law 3mlo cancel 
router.patch("/cancel-friend-request/:friendRequestId",authentication(),
    validation(validators.acceptFriendRequest),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IFriendRequest>> => {
            const request = await userService.cancelFriendRequest(req.params as AcceptFriendRequestDto, req.user)
            return { data: request }
        }
    )
)

//btshilo mn 3ndk zi fb bs lsa enta 3ndo w howa msh 3ndk
router.patch("/unfollow/:userId", authentication(),
    validation(validators.unfollowUser),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await userService.unfollowUser(req.params as any, req.user);
            return { data, status: 200 };
        }
    )
);


//btshilo mn alfriends mn 3ndk w enta bttshal mn 3ndo 
router.patch("/remove-friend/:userId", authentication(),
    validation(validators.unfollowUser),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await userService.unfollowUser(req.params as any, req.user);
            return { data, status: 200 };
        }
    )
);




router.get("/search",authentication(),validation(validators.searchUsers),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const { q, page, limit } = req.validate.query;
            const data = await userService.searchUsers(q, req.user._id, page, limit);
            return { data, status: 200 };
        }
    )
);

router.get("/suggestions",authentication(),responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 10;
            const data = await userService.getSuggestions(req.user, page, limit);
            return { data, status: 200 };
        }
    )
);


router.get("/settings",authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await userService.getSettings(req.user);
            return { data, status: 200 };
        }
    )
);

router.patch("/settings",authentication(),validation(validators.updateSettings),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await userService.updateSettings(req.user, req.validate.body);
            return { data, status: 200 };
        }
    )
);

export default router;