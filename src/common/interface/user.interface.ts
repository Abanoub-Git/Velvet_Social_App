import mongoose from "mongoose";
import { GenderEnum, ProfileVisibilityEnum, ProviderEnum, RoleEnum, TwoStepVerificationEnum } from "../enum";

export interface IUser {
    firstName: string;
    lastName: string;
    email: string;
    username?: string;
    password?: string;
    provider: ProviderEnum;
    phone?: string;
    DOB?: string;
    confirmEmail?: string;
    image?: string;
    coverImage?: string[];
    changeCredentialsTime?: Date;
    twoStepVerification: TwoStepVerificationEnum;
    gender: GenderEnum;
    role: RoleEnum;
    profileVisibility: ProfileVisibilityEnum;
    friends: mongoose.Types.ObjectId[] | IUser[];
    createdAt?:string;
    updatedAt?:string;
}
