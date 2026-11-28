import { z } from "zod";
import { createComment, deleteComment, getSingleComment, list, react, replyComment, updateComment } from "../comment.validation";

export type CreateCommentDto = z.infer<ReturnType<typeof createComment>>;
export type ReplyCommentDto = z.infer<ReturnType<typeof replyComment>>;
export type UpdateCommentDto = z.infer<ReturnType<typeof updateComment>>;
export type ListDto = z.infer<ReturnType<typeof list>>;
export type ReactDto = z.infer<ReturnType<typeof react>>;
export type GetSingleCommentDto = z.infer<ReturnType<typeof getSingleComment>>;
export type DeleteCommentDto = z.infer<ReturnType<typeof deleteComment>>;
