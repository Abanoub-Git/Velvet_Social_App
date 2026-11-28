import mongoose from "mongoose";
import { FriendRequestEnum, GenderEnum, ProfileVisibilityEnum, ProviderEnum, RoleEnum, TwoStepVerificationEnum } from "../enum";
import { IUser } from "./user.interface";

export interface IFriendRequest {
    senderId: mongoose.Types.ObjectId | IUser;
    receiverId: mongoose.Types.ObjectId | IUser;
    createdAt?:string;
    updatedAt?:string;
    note?:string;
    status:FriendRequestEnum;
}

