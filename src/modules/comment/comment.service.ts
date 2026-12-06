import { HydratedDocument } from "mongoose";
import { BadRequestException, ForbiddenException, NotfoundException } from "../../common/exception";
import { IPaginate, IComment } from "../../common/interface";
import { CloudService, cloudService } from "../../common/service";
import { IFile } from "../../common/types/multer.types.js";
import { createOtp, toObjectId } from "../../common/utils";
import { HUser } from "../../DB/model";
import { CommentRepository, NotificationRepository, UserRepository } from "../../common/repository";
import { CreateCommentDto, ListDto, ReactDto, ReplyCommentDto, UpdateCommentDto } from "./dto/comment.dto";
import { postService, PostService } from "../post";
import { NotificationTypeEnum } from "../../common/enum";
import { notificationAppService } from "../notification/notification.service";

export class CommentService {
    private readonly commentRepository: CommentRepository;
    private readonly postService: PostService;
    private readonly userRepository: UserRepository;
    private readonly notificationRepository: NotificationRepository;
    private readonly cloudService: CloudService;

    constructor() {
        this.postService = postService;
        this.userRepository = new UserRepository();
        this.commentRepository = new CommentRepository();
        this.notificationRepository = new NotificationRepository();
        this.cloudService = cloudService;
    }


    async list(user: HUser, { limit = 10, page = 1, search, postId, parentId, commentId }: ListDto["query"]): Promise<IPaginate<IComment>> {
        const filter: any = {};
        if (postId) {
            await this.postService.getPost(postId, user);
            filter.postId = toObjectId(postId);
        }
        const parent = parentId || commentId;
        if (parent) {
            filter.commentId = toObjectId(parent);
        } else {
            filter.$or = [{ commentId: { $exists: false } }, { commentId: null }];
        }
        return await this.commentRepository.paginate({
            filter,
            page,
            limit,
            options: {
                sort: { createdAt: -1 },
                populate: [
                    { path: "createdBy", select: "firstName lastName username image" },
                    {
                        path: "replies",
                        populate: [
                            { path: "createdBy", select: "firstName lastName username image" },
                            { path: "replies" }
                        ]
                    }
                ]
            }
        });
    }


    async getSingleComment({ commentId, CommentId, user }: { commentId?: string; CommentId?: string; user: HUser }): Promise<HydratedDocument<IComment>> {
        const targetId = commentId || CommentId;
        if (!targetId) {
            throw new NotfoundException("Comment not found");
        }
        const comment = await this.commentRepository.findById({
            id: toObjectId(targetId),
            options: {
                populate: [
                    { path: "createdBy", select: "firstName lastName username image" },
                    {
                        path: "replies",
                        populate: [
                            { path: "createdBy", select: "firstName lastName username image" },
                            { path: "replies" }
                        ]
                    }
                ]
            }
        });
        if (!comment) {
            throw new NotfoundException("Comment not found");
        }
        await this.postService.getPost(comment.postId.toString(), user);
        return comment;
    }


    async createComment({ postId, parentId, commentId, content, mentions }: CreateCommentDto["body"], user: HUser, files: IFile[] = []): Promise<IComment> {
        const parent = parentId || commentId;
        if (parent) {
            return await this.replyOnComment({ commentId: parent, postId, content, mentions } as any, user, files);
        }
        const post = await this.postService.getPost(postId, user);
        let assetsId = createOtp();
        let attachments: string[] = [];
        if (mentions?.length && (await this.userRepository.find({
            filter: { _id: { $in: mentions } },
        })).length !== mentions.length) {
            throw new NotfoundException("Some of mentioned account not exist");
        }
        if (files?.length) {
            attachments = await this.cloudService.uploadAssets({
                files,
                path: `Post/${post.folderId}/Comments/${assetsId}`,
            });
        }

        const comment = await this.commentRepository.createOne({
            data: { postId, createdBy: user._id, assetsId, content, attachments, mentions },
        });

        // Notifications
        const mentionRecipientIds = Array.from(new Set((mentions || []).map((m: any) => m.toString())))
            .filter(id => id !== user._id.toString());
        if (mentionRecipientIds.length) {
            await notificationAppService.createNotification({
                recipient_ids: mentionRecipientIds,
                type: NotificationTypeEnum.COMMENT,
                target_id: comment._id.toString(),
                title: "New Mention",
                body: `${user.username || user.firstName} mentioned you in a comment`
            }, user);
        }
        const postOwnerId = (post.createdBy?.toString() || (post as any).createdBy?.toString());
        if (postOwnerId && postOwnerId !== user._id.toString() && !mentionRecipientIds.includes(postOwnerId)) {
            await notificationAppService.createNotification({
                recipient_id: postOwnerId,
                type: NotificationTypeEnum.COMMENT,
                target_id: comment._id.toString(),
                title: "New Comment",
                body: `${user.username || user.firstName} commented on your post`
            }, user);
        }

        return comment;
    }



    async replyOnComment({ commentId, parentId, postId, content, mentions }: ReplyCommentDto["body"], user: HUser, files: IFile[] = []): Promise<IComment> {
        const targetParentId = commentId || parentId;
        const parentComment = await this.commentRepository.findOne({
            filter: {
                _id: targetParentId
            },
            options: {
                populate: [{ path: "postId", match: { ...this.postService.getPrivacy(user) } }]
            }
        });
        if (!parentComment?.postId) {
            throw new NotfoundException("Fail to find matching comment");
        }
        const parentPostId = (parentComment.postId as any)?._id?.toString() || parentComment.postId.toString();
        if (parentPostId !== postId) {
            throw new BadRequestException("Parent comment does not belong to the specified post");
        }
        const post = await this.postService.getPost(postId, user);
        let assetsId = createOtp();
        let attachments: string[] = [];
        if (mentions?.length && (await this.userRepository.find({
            filter: { _id: { $in: mentions } },
        })).length !== mentions.length) {
            throw new NotfoundException("Some of mentioned account not exist");
        }
        if (files?.length) {
            attachments = await this.cloudService.uploadAssets({
                files,
                path: `Post/${post.folderId}/Comments/${assetsId}`,
            });
        }

        const comment = await this.commentRepository.createOne({
            data: { commentId: targetParentId, postId, createdBy: user._id, assetsId, content, attachments, mentions },
        });

        // Notifications
        const mentionRecipientIds = Array.from(new Set((mentions || []).map((m: any) => m.toString())))
            .filter(id => id !== user._id.toString());
        if (mentionRecipientIds.length) {
            await notificationAppService.createNotification({
                recipient_ids: mentionRecipientIds,
                type: NotificationTypeEnum.COMMENT,
                target_id: comment._id.toString(),
                title: "New Mention",
                body: `${user.username || user.firstName} mentioned you in a comment`
            }, user);
        }
        const parentOwnerId = (parentComment.createdBy as any)?._id?.toString() || parentComment.createdBy?.toString();
        if (parentOwnerId && parentOwnerId !== user._id.toString() && !mentionRecipientIds.includes(parentOwnerId)) {
            await notificationAppService.createNotification({
                recipient_id: parentOwnerId,
                type: NotificationTypeEnum.COMMENT,
                target_id: comment._id.toString(),
                title: "New Reply",
                body: `${user.username || user.firstName} replied to your comment`
            }, user);
        }

        return comment;
    }



    async updateComment(
        { commentId }: UpdateCommentDto["params"],
        { content, mentions = [], removeMentions = [], removeAttachments = [] }: UpdateCommentDto["body"],
        user: HUser,
        files: IFile[] = []
    ): Promise<IComment> {
        const comment = await this.commentRepository.findById({ id: toObjectId(commentId) });
        if (!comment) {
            throw new NotfoundException("Comment not found");
        }
        const commentOwnerId = (comment.createdBy as any)?._id?.toString() || comment.createdBy?.toString();
        if (commentOwnerId !== user._id.toString()) {
            throw new ForbiddenException("Only the comment owner can update their comment");
        }
        if (mentions?.length && (await this.userRepository.find({ filter: { _id: { $in: mentions } } })).length !== mentions.length) {
            throw new NotfoundException("Some of mentioned account not exist");
        }
        removeAttachments = removeAttachments.filter(ele => comment.attachments?.includes(ele));
        const commentAttachmentsLength = (comment.attachments?.length || 0) + files.length - removeAttachments.length;
        if (commentAttachmentsLength > 3) {
            throw new BadRequestException("Comment cannot hold more than 3 files");
        }
        const commentContent = content ?? comment.content;
        if (!commentContent?.length && commentAttachmentsLength < 1) {
            throw new BadRequestException("Comment cannot be empty");
        }
        const post = await this.postService.getOnePost({ postId: comment.postId.toString(),user });
        let newAttachments: string[] = [];
        if (files.length) {
            newAttachments = await this.cloudService.uploadAssets({
                files,
                path: `Post/${post.folderId}/Comments/${comment.assetsId}`,
            });
        }
        const updatedComment = await this.commentRepository.findOneAndUpdate({
            filter: { _id: comment._id, createdBy: user._id },
            update: [
                {
                    $set: {
                        content: commentContent,
                        mentions: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$mentions",
                                        removeMentions.map(ele => toObjectId(ele))
                                    ]
                                },
                                mentions.map(ele => toObjectId(ele))
                            ]
                        },
                        attachments: {
                            $setUnion: [
                                {
                                    $setDifference: [
                                        "$attachments",
                                        removeAttachments
                                    ]
                                },
                                newAttachments
                            ]
                        }
                    }
                }
            ]
        });
        if (!updatedComment) {
            if (newAttachments?.length) {
                await this.cloudService.deleteAssets({ Keys: newAttachments });
            }
            throw new NotfoundException("Comment not found");
        }
        if (removeAttachments?.length) {
            await this.cloudService.deleteAssets({ Keys: removeAttachments });
        }

        // Notify newly mentioned users
        const oldMentionsSet = new Set(((comment.mentions as any[]) || []).map(m => (m?._id || m).toString()));
        const newMentionIds = Array.from(new Set(mentions.map((m: any) => m.toString())))
            .filter(id => !oldMentionsSet.has(id) && id !== user._id.toString());
        if (newMentionIds.length) {
            await notificationAppService.createNotification({
                recipient_ids: newMentionIds,
                type: NotificationTypeEnum.COMMENT,
                target_id: updatedComment._id.toString(),
                title: "New Mention",
                body: `${user.username || user.firstName} mentioned you in a comment`,
            }, user);
        }

        return updatedComment;
    }


    async deleteComment({ commentId }: { commentId: string }, user: HUser): Promise<{ message: string }> {
        const comment = await this.commentRepository.findById({ id: toObjectId(commentId) });
        if (!comment) {
            throw new NotfoundException("Comment not found");
        }
        const post = await this.postService.getOnePost({ postId: comment.postId.toString() ,user});
        const isCommentOwner = (comment.createdBy as any)?._id?.toString() === user._id.toString() || comment.createdBy?.toString() === user._id.toString();
        const isPostOwner = (post.createdBy as any)?._id?.toString() === user._id.toString() || post.createdBy?.toString() === user._id.toString() || (post as any).createdBy?.toString() === user._id.toString();
        if (!isCommentOwner && !isPostOwner) {
            throw new ForbiddenException("You are not authorized to delete this comment");
        }

        // Cascade soft-delete: find all active replies recursively
        const visited = new Set<string>([comment._id.toString()]);
        let allCommentsToDelete: HydratedDocument<IComment>[] = [comment as HydratedDocument<IComment>];
        let currentParentIds = [comment._id];
        while (currentParentIds.length > 0) {
            const replies = await this.commentRepository.find({
                filter: { commentId: { $in: currentParentIds } }
            });
            const unseenReplies = replies.filter(r => !visited.has(r._id.toString()));
            if (!unseenReplies.length) break;
            for (const r of unseenReplies) {
                visited.add(r._id.toString());
            }
            allCommentsToDelete.push(...unseenReplies);
            currentParentIds = unseenReplies.map(r => r._id);
        }

        const allIds = allCommentsToDelete.map(c => c._id);
        const now = new Date();

        // Soft-delete comments and replies in MongoDB
        await this.commentRepository.updateMany({
            filter: { _id: { $in: allIds }, deleted_at: null },
            update: { $set: { deleted_at: now } }
        });

        // Soft-delete related notifications
        await this.notificationRepository.updateMany({
            filter: { target_id: { $in: allIds }, deleted_at: null },
            update: { $set: { deleted_at: now } }
        });

        return { message: "Comment and replies soft-deleted successfully" };
    }


    async react(user: HUser, { commentId }: ReactDto["params"], { emoji }: ReactDto["body"]): Promise<IComment> {
        const Comment = await this.commentRepository.findOneAndUpdate({
            filter: {
                _id: commentId,
                ...this.postService.getPrivacy(user)
            },
            update: [
                {
                    $set: {
                        reactions: {
                            $let: {
                                vars: {
                                    userReactions: {
                                        $filter: {
                                            input: "$reactions",
                                            as: "item",
                                            cond: {
                                                $eq: ["$$item.createdBy", user._id]
                                            }
                                        }
                                    }
                                },

                                in: {
                                    //check if already exist
                                    $cond: [
                                        { $gt: [{ $size: "$$userReactions" }, 0] },
                                        //if exist 
                                        {
                                            $cond: [
                                                {
                                                    $eq: [
                                                        { $first: "$$userReactions.emoji" },
                                                        emoji
                                                    ]
                                                },

                                                //if same reaction remove 
                                                {
                                                    $filter: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        cond: { $ne: ["$$item.createdBy", user._id] } //mafish $ 3shan da condition mobashr
                                                    }
                                                },

                                                //else change reaction
                                                {
                                                    $map: {
                                                        input: "$reactions",
                                                        as: "item",
                                                        in: {
                                                            $cond: [
                                                                {
                                                                    $eq: ["$$item.createdBy", user._id],
                                                                },
                                                                {
                                                                    $mergeObjects: [

                                                                        "$$item",
                                                                        {
                                                                            emoji,
                                                                            updatedAt: "$$NOW"
                                                                        }

                                                                    ],
                                                                },
                                                                "$$item"
                                                            ]
                                                        }
                                                    }
                                                }
                                            ]
                                        },
                                        //else not
                                        {
                                            $concatArrays: [
                                                "$reactions",
                                                [{
                                                    createdBy: user._id,
                                                    emoji,
                                                    createdAt: "$$NOW",
                                                    updatedAt: "$$NOW"
                                                }]
                                            ]
                                        }
                                    ],
                                }
                            }
                        }
                    }
                }
            ]
        })

        if (!Comment) {
            throw new NotfoundException("Fail to find this Comment")
        }
        return Comment.toJSON()
    }


}

export const commentService = new CommentService();




