import { NextFunction, Request, Response, Router } from "express";
import { IPaginate, IPost, IResponse } from "../../common/interface";
import { IFile } from "../../common/types/multer.types.js";
import { fileValidation, localFileUpload } from "../../common/utils/multer";
import { authentication, responseFormatter, uploadMiddleware, validation } from "../../middleware";
import { postService } from "./post.service";
import * as validators from "./post.validation";
import { ListDto, ReactDto, UpdatePostDto } from "./dto/post.dto";

const router = Router({ caseSensitive: true, strict: true });


router.post("/",authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
  }),
  validation(validators.createPost),
  responseFormatter(
    async (req: Request,res: Response,next: NextFunction): Promise<IResponse<any>> => {
      const request = await postService.createPost(req.validate.body,req.user,req.files as IFile[]);
      return { data: request };
    }
  )
);



router.get("/",authentication(),
  validation(validators.list),
  responseFormatter(
    async (req: Request, response: Response, next: NextFunction): Promise<IResponse<IPaginate<IPost>>> => {
      const data = await postService.list(req.user, req.validate.query as ListDto["query"])
      return { status: 200, data }
    }
  )
)


router.get("/:postId",authentication(),validation(validators.getSinglePost),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IPost>> => {
            const data = await postService.getOnePost({ ...req.validate.params, user: req.user });
            return { data, status: 200 };
        }
    )
);


router.patch("/:postId",authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
    isRequired: false,
  }),
  validation(validators.updatePost),
  responseFormatter(
    async (req: Request,res: Response,next: NextFunction): Promise<IResponse<IPost>> => {
      const post = await postService.updatePost(req.params as UpdatePostDto['params'],req.validate.body,req.user, req.files as IFile[]);
      return { data: post };
    }
  )
);


router.patch("/:postId/react",
    authentication(),
    validation(validators.react),
    responseFormatter(
        async (req: Request, response: Response, next: NextFunction): Promise<IResponse<IPost>> => {
            const data = await postService.react(req.user, req.params as ReactDto["params"], req.validate.body)
            return { data }
        }
    )
)


router.delete("/:postId", authentication(),
  validation(validators.deletePost),
  responseFormatter(
    async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
      const data = await postService.deletePost(req.params as any, req.user);
      return { data, status: 200 };
    }
  )
);

export default router;
