import mongoose from "mongoose";
import { IUser } from "./user.interface";
import { ChatTypeEnum } from "../enum";
import { IReaction } from "./post.interface";

export interface IChat {
    createdBy: mongoose.Types.ObjectId | IUser;
    participants: mongoose.Types.ObjectId[] | IUser[];
    type: ChatTypeEnum;

    //group
    groupImage?: string;
    groupname?: string;

    createdAt?: Date;
    updatedAt?: Date;
}


export interface IMessage {
    createdBy: mongoose.Types.ObjectId | IUser;
    content: string;
    seenAt: Date;
    seenBy?: mongoose.Types.ObjectId[] | IUser[];
    attachments: string[];
    reactions?: IReaction[];
    messageId?: mongoose.Types.ObjectId | IMessage;
    chatId: mongoose.Types.ObjectId | IChat;
    mentions: mongoose.Types.ObjectId[] | IUser[];
    createdAt?: Date;
    updatedAt?: Date;
}