import mongoose, { HydratedDocument } from "mongoose";
import { IPost, IReaction } from "../../common/interface";
import { PrivacyEnum, ReactionEnum } from "../../common/enum";



export const reactionSchema = new mongoose.Schema<IReaction>(
    {
        createdBy: {
            type: mongoose.Types.ObjectId,
            ref: "User",
            required: true,
        },
        emoji: {
            type: Number,
            enum: ReactionEnum,
            default: ReactionEnum.LIKE,
        },
    },
    {
        timestamps: true,
        strictQuery: true,
        autoIndex: true,
        toObject: { virtuals: true },
        toJSON: { virtuals: true },
    }
);


const postSchema = new mongoose.Schema<IPost>(
  {
    folderId: {type:Number,required:true},
    sharedBy: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    mentions: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    allowShare: Boolean,
    attachments: [String],
    content: {
      type: String,
      required: function (this) {
        return !this.attachments?.length;
      },
    },
    createBy: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
      alias: "createdBy",
    },
    reactions: [reactionSchema],
    privacy: {
      type: Number,
      enum: PrivacyEnum,
      default: PrivacyEnum.PUBLIC,
    },
  },
  {
    timestamps: true,
    strictQuery: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  }
);

//3shan alpost y3rf men alcomments bta3to 
postSchema.virtual("comments",{
  localField:"_id",
  foreignField:"postId",
  ref:"Comment",
  justOne:true //leh 3shan y3rd awl comment bs 7b yshof alba2i yob2a FE see more 
})


export const PostModel = mongoose.models.Post || mongoose.model<IPost>("Post",postSchema)
export type HPost = HydratedDocument<IPost>