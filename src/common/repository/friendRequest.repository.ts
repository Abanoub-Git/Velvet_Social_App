import { IFriendRequest } from "../interface";
import { DatabaseRepository } from "./db.repository";
import { FriendRequestModel } from "../../DB/model";

export class FriendRequestRepository extends DatabaseRepository<IFriendRequest> {
    constructor() {
        super(FriendRequestModel)
    }
}