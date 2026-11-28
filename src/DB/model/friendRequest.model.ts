import mongoose, { HydratedDocument } from "mongoose";
import { IFriendRequest } from "../../common/interface";
import { FriendRequestEnum } from "../../common/enum";

const friendRequestSchema = new mongoose.Schema<IFriendRequest>({
    note: { type: String, minlength: 5, maxLength: 5000 },
    senderId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    status:{ type:Number , default: FriendRequestEnum.PENDING , enum:FriendRequestEnum }
}, {
    timestamps: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
    strict: true,
    strictQuery: true
});




export const FriendRequestModel = mongoose.models.FriendRequest || mongoose.model<IFriendRequest>("FriendRequest", friendRequestSchema);
export type HFriendRequest = HydratedDocument<IFriendRequest>