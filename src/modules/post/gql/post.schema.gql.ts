import { postResolver } from "./post.resolver"
import * as PostGQLTypes from "./post.types.gql";
import * as PostGQLArgs from "./post.args.gql";

export class PostGQLSchema {
    constructor() { }

    registerQuery() {
        return {
           getPost:{ //di kda api
            type:PostGQLTypes.onePostType,
            args:PostGQLArgs.getPost,
            resolve:postResolver.getPost
           }
        }
    }

    registerMutation() {
        return {
           
        }
    }
}

export const postGQLSchema = new PostGQLSchema()