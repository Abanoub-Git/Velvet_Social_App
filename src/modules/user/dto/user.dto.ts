import {z} from "zod";
import { acceptFriendRequest, sendFriendRequest, unfollowUser } from "../user.validation";


export type SendFriendRequestDto = z.infer<ReturnType<typeof sendFriendRequest>>['body']
export type AcceptFriendRequestDto = z.infer<ReturnType<typeof acceptFriendRequest>>['params']
export type UnfollowUserDto = z.infer<ReturnType<typeof unfollowUser>>['params']