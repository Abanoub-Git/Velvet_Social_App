import { z } from "zod"
import { LanguageEnum } from "../../common/enum"
import { generalValidationFields } from "../../common/utils"

export const sendMessage = (lang: LanguageEnum) => {
    return z.strictObject({
        sendTo: generalValidationFields.id(lang),
        content: z.string().min(2),
    })
}