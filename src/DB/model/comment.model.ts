
import mongoose, { HydratedDocument } from "mongoose";
import { IComment } from "../../common/interface";
import { reactionSchema } from "./post.model";


const commentSchema = new mongoose.Schema<IComment>({
    
    commentId: { type: mongoose.Types.ObjectId, ref: "Comment", alias: "parentId" },
    postId: { type: mongoose.Types.ObjectId, ref: "Post", required: true },
    assetsId: { type: String },
    createdBy: { type: mongoose.Types.ObjectId, ref: "User", required: true },
    mentions: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    attachments: [String],
    content: { type: String, min: 5, max: 50000, required: function (this) { return !this.attachments?.length } },
    reactions: [reactionSchema],

}, {
    timestamps: true,
    strictQuery: true,
    autoIndex: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
})


//3shan alpost y3rf men alcomments bta3to 
commentSchema.virtual("replies",{
  localField:"_id",
  foreignField:"commentId",
  ref:"Comment",
  justOne:true //leh 3shan y3rd awl comment bs 7b yshof alba2i yob2a FE see more 
})

export const CommentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema)
export type HComment = HydratedDocument<IComment>
