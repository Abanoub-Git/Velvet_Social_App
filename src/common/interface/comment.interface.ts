import mongoose from "mongoose";
import { IUser } from "./user.interface";
import { IPost, IReaction } from "./post.interface";

export interface IComment {
    assetsId: string;
    content: string;
    attachments: string[];
    mentions?: mongoose.Types.ObjectId[] | IUser[];
    reactions?: IReaction[];

    createdBy: mongoose.Types.ObjectId | IUser;
    postId: mongoose.Types.ObjectId | IPost;
    commentId?: mongoose.Types.ObjectId | IComment;
    parentId?: mongoose.Types.ObjectId | IComment;
    deleted_at?: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}
