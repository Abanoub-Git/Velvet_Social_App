import mongoose from "mongoose";
import { IChat } from "../../common/interface";
import { HydratedDocument } from "mongoose";
import { ChatTypeEnum } from "../../common/enum";

const ChatSchema = new mongoose.Schema<IChat>(
    {
        createdBy: {
            type: mongoose.Types.ObjectId,
            ref: "User",
            required: true
        },

        participants: [{
            type: mongoose.Types.ObjectId,
            ref: "User",
            required: true
        }],

        type: {
            type: Number,
            enum: ChatTypeEnum,
            default: ChatTypeEnum.INDIVIDUAL
        },

        groupImage: {
            type: String
        },

        groupname: {
            type: String,
            required: function (this: IChat) {
                return this.type === ChatTypeEnum.GROUP;
            }
        }
    },
    {
        timestamps: true,
        strictQuery: true,
        autoIndex: true,
        toObject: { virtuals: true },
        toJSON: { virtuals: true }
    }
);


ChatSchema.virtual("messages", {
    localField: "_id",
    foreignField: "chatId",
    ref: "Message",
    justOne: true
});

export const ChatModel =mongoose.models.Chat || mongoose.model<IChat>("Chat", ChatSchema);
export type HChat = HydratedDocument<IChat>;


