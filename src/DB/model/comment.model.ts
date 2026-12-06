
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
    deleted_at: { type: Date, default: null, index: true },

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
})

const softDeleteFilterOps = ["find", "findOne", "countDocuments", "findOneAndUpdate", "updateOne", "updateMany"] as const;
for (const op of softDeleteFilterOps) {
  commentSchema.pre(op, function () {
    if ((this.getOptions() as any)?.includeDeleted) return;
    const filter = this.getFilter();
    if (filter.deleted_at === undefined) {
      this.where({ deleted_at: null });
    }
  });
}

commentSchema.pre("aggregate", function () {
  if ((this.options as any)?.includeDeleted) return;
  const pipeline = this.pipeline();
  const firstStage = pipeline[0] as Record<string, any> | undefined;
  if (firstStage?.$match && firstStage.$match.deleted_at !== undefined) {
    return;
  }
  if (firstStage?.$geoNear) {
    pipeline.splice(1, 0, { $match: { deleted_at: null } });
  } else {
    pipeline.unshift({ $match: { deleted_at: null } });
  }
});

export const CommentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema)
export type HComment = HydratedDocument<IComment>
