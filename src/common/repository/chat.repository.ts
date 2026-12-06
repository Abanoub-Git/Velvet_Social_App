import { ChatModel } from "../../DB/model/chat.model";
import { IChat } from "../interface";
import { DatabaseRepository } from "./db.repository";

export class ChatRepository extends DatabaseRepository<IChat> {
    constructor() {
        super(ChatModel);
    }
}

