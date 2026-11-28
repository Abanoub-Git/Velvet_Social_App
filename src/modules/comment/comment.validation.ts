import { z } from "zod";
import { generalValidationFields } from "../../common/utils";
import { LanguageEnum, PrivacyEnum, ReactionEnum } from "../../common/enum";

export const createComment = (lang: LanguageEnum) => {
  return z.object({
    body: z.strictObject({
      postId: generalValidationFields.id(lang),
      parentId: generalValidationFields.id(lang).optional(),
      commentId: generalValidationFields.id(lang).optional(),
      mentions: z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
      content: z.string().min(5).max(50000).optional(),
    }),
    files: z.array(generalValidationFields.file(lang)).optional(),
  }).superRefine((data, ctx) => {
    if (!data.body?.content?.length && !data.files?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message: "content is required",
      });
    }
    if (data.body.mentions?.length) {
      data.body.mentions = [...new Set(data.body.mentions)];
    }
  });
};



export const replyComment = (lang: LanguageEnum) => {
  return z.object({
    body: z.strictObject({
      postId: generalValidationFields.id(lang),
      commentId: generalValidationFields.id(lang).optional(),
      parentId: generalValidationFields.id(lang).optional(),
      mentions: z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
      content: z.string().min(5).max(50000).optional(),
    }),
    files: z.array(generalValidationFields.file(lang)).optional(),
  }).superRefine((data, ctx) => {
    if (!data.body?.commentId && !data.body?.parentId) {
      ctx.addIssue({
        code: "custom",
        path: ["commentId"],
        message: "commentId or parentId is required",
      });
    }
    if (!data.body?.content?.length && !data.files?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["content"],
        message: "content is required",
      });
    }
    if (data.body.mentions?.length) {
      data.body.mentions = [...new Set(data.body.mentions)];
    }
  });
};




export const updateComment = (lang: LanguageEnum) => {
  return z.object({
    params: z.strictObject({
      commentId:generalValidationFields.id(lang)
    }),
    body: z.strictObject({
      removeAttachments: z.array(z.string()).min(1).optional(),
      removeMentions: z.array(generalValidationFields.id(lang)).min(1).optional(),
      mentions: z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
      allowShare: z
        .stringbool({ truthy: ["true"], falsy: ["false"] })
        .optional(),
      content: z.string().min(5).max(50000).optional(),
      privacy: z.coerce.number().pipe(z.union([z.literal(PrivacyEnum.FRIENDS),z.literal(PrivacyEnum.PUBLIC),z.literal(PrivacyEnum.ONLY_ME),])).optional(),
    }),
    files: z.array(generalValidationFields.file(lang).optional()).optional(),
  }).superRefine((data, ctx) => {
    console.log({ data });

    if (data.body.mentions?.length) {
      data.body.mentions = [...new Set(data.body.mentions)];
    }
    if (data.body.removeMentions?.length) {
      data.body.removeMentions = [...new Set(data.body.removeMentions)];
    }
    if (data.body.removeAttachments?.length) {
      data.body.removeAttachments = [...new Set(data.body.removeAttachments)];
    }
  });
};




export const react = (lang: LanguageEnum) => {
  return z.object({
    params: z.strictObject({
      commentId: generalValidationFields.id(lang),
    }),
    body: z.strictObject({
      emoji: z.enum(ReactionEnum).default(ReactionEnum.LIKE),
    }),
  });
};



export const list = (lang: LanguageEnum) => {
  return z.object({
    query: z.strictObject({
      page: z.coerce.number().min(1).default(1),
      limit: z.coerce.number().min(1).default(10),
      search: z.string().optional(),
      postId: generalValidationFields.id(lang).optional(),
      parentId: generalValidationFields.id(lang).optional(),
      commentId: generalValidationFields.id(lang).optional(),
    }),
  });
};




export const getSingleComment = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            commentId: generalValidationFields.id(lang),
        }),
    });
};




export const deleteComment = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            commentId: generalValidationFields.id(lang),
        }),
    });
};
