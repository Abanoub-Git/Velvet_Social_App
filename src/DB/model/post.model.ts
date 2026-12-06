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
    createdBy: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reactions: [reactionSchema],
    privacy: {
      type: Number,
      enum: PrivacyEnum,
      default: PrivacyEnum.PUBLIC,
    },
    deleted_at: {
      type: Date,
      default: null,
      index: true,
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
})

const softDeleteFilterOps = ["find", "findOne", "countDocuments", "findOneAndUpdate", "updateOne", "updateMany"] as const;
for (const op of softDeleteFilterOps) {
  postSchema.pre(op, function () {
    if ((this.getOptions() as any)?.includeDeleted) return;
    const filter = this.getFilter();
    if (filter.deleted_at === undefined) {
      this.where({ deleted_at: null });
    }
  });
}

postSchema.pre("aggregate", function () {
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

export const PostModel = mongoose.models.Post || mongoose.model<IPost>("Post",postSchema)
export type HPost = HydratedDocument<IPost>