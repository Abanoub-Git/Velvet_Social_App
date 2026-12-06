import { z } from "zod";
import { generalValidationFields } from "../../common/utils";
import { LanguageEnum, PrivacyEnum, ReactionEnum } from "../../common/enum";


//Validation of GQL on get post api
export const getPost = (lang: LanguageEnum) => {
    return z.strictObject({
        postId: generalValidationFields.id(lang)
    });
};



export const createPost = (lang: LanguageEnum) => {
  return z.object({
    body: z.strictObject({
      mentions: z.array(generalValidationFields.id(lang)).min(1).max(5).optional(),
      allowShare: z.stringbool({truthy:['true'],falsy:['false']}).default(true), //3shan ali da5l formdata string w da boolean
      content: z.string().min(5).max(50000).optional(),
      privacy: z.coerce.number().pipe(z.union([z.literal(PrivacyEnum.FRIENDS),z.literal(PrivacyEnum.PUBLIC),z.literal(PrivacyEnum.ONLY_ME)])).default(PrivacyEnum.PUBLIC), //nfs alklam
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



export const updatePost = (lang: LanguageEnum) => {
  return z.object({
    params: z.strictObject({
      postId:generalValidationFields.id(lang)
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
      postId: generalValidationFields.id(lang),
    }),
    body: z.strictObject({
      emoji: z.enum(ReactionEnum).default(ReactionEnum.LIKE),
    }),
  });
};




export const list = (lang: LanguageEnum) => {
  return z.object({
    query: z.strictObject({
      page: z.coerce.number().min(1),
      limit: z.coerce.number().min(1),
      search: z.string().optional(),
    }),
  });
};




export const getSinglePost = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            postId: generalValidationFields.id(lang),
        }),
    });
};




export const deletePost = (lang: LanguageEnum) => {
    return z.object({
        params: z.strictObject({
            postId: generalValidationFields.id(lang),
        }),
    });
};
