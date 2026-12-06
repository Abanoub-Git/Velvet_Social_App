import mongoose, { HydratedDocument } from "mongoose";
import { INotification } from "../../common/interface";
import { NotificationTypeEnum } from "../../common/enum";

const notificationSchema = new mongoose.Schema<INotification>({
    recipient_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    sender_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    type: {
        type: String,
        enum: Object.values(NotificationTypeEnum),
        required: true,
    },
    target_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: false,
    },
    is_read: {
        type: Boolean,
        default: false,
        index: true,
        alias: "is_seen",
    },
    deleted_at: {
        type: Date,
        default: null,
        index: true,
    },
    created_at: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

notificationSchema.virtual("notification_id").get(function () {
    return this._id;
});

const softDeleteFilterOps = ["find", "findOne", "countDocuments", "findOneAndUpdate", "updateOne", "updateMany"] as const;
for (const op of softDeleteFilterOps) {
    notificationSchema.pre(op, function () {
        if ((this.getOptions() as any)?.includeDeleted) return;
        const filter = this.getFilter();
        if (filter.deleted_at === undefined) {
            this.where({ deleted_at: null });
        }
    });
}

notificationSchema.pre("aggregate", function () {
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

export const NotificationModel = mongoose.models.Notification || mongoose.model<INotification>("Notification", notificationSchema);
export type HNotification = HydratedDocument<INotification>;
