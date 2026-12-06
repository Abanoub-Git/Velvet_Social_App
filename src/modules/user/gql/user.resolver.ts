import { GQLAuthentication } from "../../../common/utils";
import { userService, UserService } from "../user.service";

export class UserResolver {
    private userService: UserService;

    constructor() {
        this.userService = userService;
    }

    welcome = (parent: unknown, args: { name: string }, ctx: any) => {
        // authentication & authorization
        // validation
        return { name: args.name };
    };

    profile = async (parent: unknown, args: unknown, ctx: any) => {
        const { user } = await GQLAuthentication({ ctx });
        return await this.userService.getUserProfile({
            userId: user._id.toString()
        });
    };
}

export const userResolver = new UserResolver();