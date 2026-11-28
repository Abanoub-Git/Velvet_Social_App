import mongoose from "mongoose";
import { IUser } from "./user.interface";
import { PrivacyEnum, ReactionEnum } from "../enum/post.enum";


export interface IReaction {
    createdAt?: Date;
    updatedAt?: Date;
    createdBy: mongoose.Types.ObjectId | IUser;
    emoji: ReactionEnum;
}

export interface IPost {
    folderId: number;
    createBy: mongoose.Types.ObjectId | IUser;
    createdBy?: mongoose.Types.ObjectId | IUser;
    content: string;
    attachments: string[];
    mentions?: mongoose.Types.ObjectId[] | IUser[];
    sharedBy: mongoose.Types.ObjectId[] | IUser[];
    allowShare: boolean;
    reactions: IReaction[];
    privacy: PrivacyEnum;
    createdAt?: Date;
    updatedAt?: Date;
}
