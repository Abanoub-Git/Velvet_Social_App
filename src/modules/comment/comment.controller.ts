import { NextFunction, Request, Response, Router } from "express";
import { IPaginate, IComment, IResponse } from "../../common/interface";
import { IFile } from "../../common/types/multer.types.js";
import { fileValidation, localFileUpload } from "../../common/utils/multer";
import { authentication, responseFormatter, uploadMiddleware, validation } from "../../middleware";
import { commentService } from "./comment.service";
import * as validators from "./comment.validation";
import { ListDto, ReactDto, UpdateCommentDto } from "./dto/comment.dto";

const router = Router({ caseSensitive: true, strict: true });


router.post("/", authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
  }),
  validation(validators.createComment),
  responseFormatter(
    async (req: Request, res: Response, next: NextFunction): Promise<IResponse<any>> => {
      const request = await commentService.createComment(req.validate.body, req.user, req.files as IFile[]);
      return { data: request };
    }
  )
);



router.post("/reply", authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
  }),
  validation(validators.replyComment),
  responseFormatter(
    async (req: Request, res: Response, next: NextFunction): Promise<IResponse<any>> => {
      const request = await commentService.replyOnComment(req.validate.body, req.user, req.files as IFile[]);
      return { data: request };
    }
  )
);



router.get("/", authentication(),
  validation(validators.list),
  responseFormatter(
    async (req: Request, response: Response, next: NextFunction): Promise<IResponse<IPaginate<IComment>>> => {
      const data = await commentService.list(req.user, req.validate.query as ListDto["query"])
      return { status: 200, data }
    }
  )
)


router.get("/:commentId", authentication(), validation(validators.getSingleComment),
  responseFormatter(
    async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IComment>> => {
      const data = await commentService.getSingleComment({ ...req.validate.params, user: req.user });
      return { data, status: 200 };
    }
  )
);




router.patch("/:commentId/react",
  authentication(),
  validation(validators.react),
  responseFormatter(
    async (req: Request, response: Response, next: NextFunction): Promise<IResponse<IComment>> => {
      const data = await commentService.react(req.user, req.params as ReactDto["params"], req.validate.body)
      return { data }
    }
  )
)


router.patch("/:commentId", authentication(),
  uploadMiddleware({
    multerMiddleware: localFileUpload({}).array("attachments", 3),
    validation: fileValidation.image,
    isRequired: false,
  }),
  validation(validators.updateComment),
  responseFormatter(
    async (req: Request, res: Response, next: NextFunction): Promise<IResponse<IComment>> => {
      const comment = await commentService.updateComment(
        req.params as UpdateCommentDto["params"],
        req.validate.body,
        req.user,
        req.files as IFile[]
      );
      return { data: comment };
    }
  )
);

router.delete("/:commentId", authentication(),
  validation(validators.deleteComment),
  responseFormatter(
    async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
      const data = await commentService.deleteComment(req.params as any, req.user);
      return { data, status: 200 };
    }
  )
);

export default router;
