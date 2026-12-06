import { RoleEnum } from "../../../common/enum";
import { GQLAuthentication, GQLAuthorization } from "../../../common/utils";
import { GQLValidation } from "../../../middleware";
import { postService, PostService } from "../post.service";
import * as validators from "../post.validation";


export class PostResolver {
    constructor() {
        this.postService = postService
    }
    private postService: PostService
    getPost = async (parent: unknown, args: { postId: string }, ctx: any) => {
        const validResult = await GQLValidation<{postId:string}>(validators.getPost,args,ctx)
        const {payload,user} = await GQLAuthentication({ctx})
        await GQLAuthorization(RoleEnum.USER,user)
        return await this.postService.getOnePost({postId:validResult.postId,user});
    };
}

export const postResolver = new PostResolver();

