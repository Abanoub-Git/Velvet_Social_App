import { MessageModel } from "../../DB/model/message.model";
import { IMessage } from "../interface";
import { DatabaseRepository } from "./db.repository";

export class MessageRepository extends DatabaseRepository<IMessage> {
    constructor() {
        super(MessageModel);
    }
}

