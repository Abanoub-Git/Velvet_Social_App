import multer from 'multer'
import {fileTypeFromBuffer} from 'file-type'
import {resolve} from 'path'
import {mkdir, readFile, unlink, writeFile} from 'fs/promises'
import { randomUUID } from 'crypto'
import { BadRequestException } from '../../exception'
import { MulterRequest } from '../../interface'
import { StorageApproachEnum } from '../../enum'
import { tmpdir } from 'os'

export const fileValidation = {
    image: ["image/jpeg", "image/png", "image/gif"],
    video: ["video/mp4", "video/mpeg", "video/webm", "video/quicktime"],
    media: [
        "image/jpeg",
        "image/png",
        "image/gif",
        "video/mp4",
        "video/mpeg",
        "video/webm",
        "video/quicktime"
    ],
    files: ["application/pdf", "application/json"]
}


//di js method ali rag3 mnha multer instance function (bthandle almulter w alfile size)
export const localFileUpload = ({maxFileSize = 5,storageApproach=StorageApproachEnum.MEMORY}:{maxFileSize?:number,storageApproach?:StorageApproachEnum}) => {
    const storage = storageApproach == StorageApproachEnum.MEMORY?  multer.memoryStorage() : multer.diskStorage({
        destination(req, file, callback) {
            callback(null,tmpdir())
        },
        filename(req, file, callback) {
            callback(null, randomUUID()+file.originalname)
        },
    })
    return multer({storage, limits: { fileSize: maxFileSize * 1024 * 1024 } })
}



//di ro7 almshro3 bt3ml process w bt5zn alfile f alpath w kol 7aga 
export const processFile = async ({customPath = "general", file, validation}:{customPath?:string, file:Express.Multer.File, validation:string[] }) => {
    if(file.path && !file.buffer){
        file.buffer = await readFile(file.path)
    }
    const result = await fileTypeFromBuffer(file.buffer)
    if (!result || !validation.includes(result.mime)) {
        if (file.path) {
            await unlink(file.path)
        }
        throw new BadRequestException("Invalid file formats")
    } else {
        if(file.path){
            await unlink(file.path)
        }
        return file
    }
}



//b3ed est5dam processFile feha lma brf3 aktr mn file
export const processFiles = async ({customPath="general", files, validation}:{customPath?:string, files:Express.Multer.File[], validation:string[] }) => {
    for (const file of files) {
        if (file.path && !file.buffer) {
            file.buffer = await readFile(file.path);
        }
        const result = await fileTypeFromBuffer(file.buffer)
        if (!result || !validation.includes(result.mime)) {
            if (file.path) {
                await unlink(file.path);
            }
            throw new BadRequestException("Invalid file formats")
        }
        if (file.path) {
            await unlink(file.path);
        }
    }
    return files;
}



//b3ed est5dam processFile feha lma brf3 aktr mn file ka fields (obj of array)
export const processFields = async ({customPath="general", fields, validation}:{customPath?:string, fields:Record<string,Express.Multer.File[]>, validation:string[] }) => {
    const assets = []
    for (const field of Object.keys(fields)) {
        for (const file of fields[field] as Express.Multer.File[]) {
            if (file.path && !file.buffer) {
                file.buffer = await readFile(file.path);
            }
            const result = await fileTypeFromBuffer(file.buffer)
            if (!result || !validation.includes(result.mime)) {
                if (file.path) {
                    await unlink(file.path);
                }
                throw new BadRequestException("Invalid file formats")
            }
            if (file.path) {
                await unlink(file.path);
            }
        }
    }

    for (const field of Object.keys(fields)) {
        const files = await processFiles({customPath, files: fields[field] as Express.Multer.File[],validation})
        assets.push({ field, files })
    }
    return assets
}



//di bt3ml customization b eni hcall anhy wa7da mn ali fo2 
export const processMulterUpload = async ({req, customPath = "general", validation = [] }:{req:MulterRequest, customPath?:string, validation:string[] }) => {
    if (req.file) {
        await processFile({customPath, file: req.file, validation })
    }
    else if (Array.isArray(req.files)) {
        await processFiles({customPath, files: req.files, validation })
    }
    else if (typeof req.files == "object" && Object.keys(req.files ?? {})?.length){
        await processFields({customPath, fields: req.files, validation })
    }    
}



