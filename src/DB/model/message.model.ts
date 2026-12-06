import mongoose from "mongoose";
import { IMessage } from "../../common/interface";
import { HydratedDocument } from "mongoose";
import { reactionSchema } from "./post.model";

const MessageSchema = new mongoose.Schema<IMessage>(
    {
        messageId: {type: mongoose.Types.ObjectId,ref: "Message"},
        chatId: {type: mongoose.Types.ObjectId,ref: "Chat",required: true},
        attachments: {type: [String]},
        content: {type: String,required: function (this) {
                return !this.attachments?.length;
            }
        },
        createdBy: {type: mongoose.Types.ObjectId,ref: "User",required: true},
        mentions: [{type: mongoose.Types.ObjectId,ref: "User"}],
        seenBy: [{type: mongoose.Types.ObjectId,ref: "User"}],
        reactions: [reactionSchema],
        seenAt: Date
    },
    {
        timestamps: true,
        strictQuery: true,
        autoIndex: true,
        toObject: { virtuals: true },
        toJSON: { virtuals: true }
    }
);

MessageSchema.virtual("replies", {
    localField: "_id",
    foreignField: "messageId",
    ref: "Message",
    justOne: true
});

export const MessageModel =mongoose.models.Message ||mongoose.model<IMessage>("Message", MessageSchema);
export type HMessage = HydratedDocument<IMessage>;