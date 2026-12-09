import { NextFunction, Request, Response } from "express";
import { LanguageEnum } from "../common/enum";
import { BadRequestException, toGQLError } from "../common/exception";
import { ZodType } from "zod";
import { IAuthSocket } from "../common/interface";


type ValidationSchemaType = (lang: LanguageEnum) => ZodType

export const validation = (schema: ValidationSchemaType) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const lang = Number(req.headers['lang']) || LanguageEnum.EN;
        const validationResult = schema(lang).safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
            files: req.files,
            file: req.file
        })
        if (!validationResult.success) {
            throw new BadRequestException("Validation Error", validationResult.error.issues)
        }
        req.validate = validationResult.data
        next()
    }
}



export const GQLValidation = async <T>(schema: ValidationSchemaType, args: T, ctx: any): Promise<T> => {
    const lang = Number(ctx.req.headers['accept-language']) || LanguageEnum.EN;
    const validationResult = schema(lang).safeParse(args);
    if (!validationResult.success) {
        throw toGQLError(new BadRequestException("validation Error",validationResult.error.issues))
    }
    return validationResult.data as T;
}



export const SocketValidation = async <T>(schema: ValidationSchemaType, args: T, socket: IAuthSocket): Promise<T> => {
    const lang = Number(socket.handshake.headers['accept-language']) || LanguageEnum.EN;
    const validationResult = schema(lang).safeParse(args)
    if (!validationResult.success) {
        throw new BadRequestException("validation Error", validationResult.error.issues)
    }
    return validationResult.data as T
}