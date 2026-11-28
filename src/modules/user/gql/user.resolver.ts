import { userService, UserService } from "../user.service"

// GQL Controller ali b3d kda hywslne balservice bta3t ay 7aga ana m7tagha
export class UserResolver {
    private userService: UserService

    constructor() {
        this.userService = userService
    }

    welcome = (parent: unknown, args: { name: string }, ctx: any) => {
        // authentication & authorization
        // validation
        return {name:args.name}
    }
}

export const userResolver = new UserResolver()