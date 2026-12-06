import { GraphQLID, GraphQLNonNull, GraphQLString } from "graphql";

export const getPost = {
    postId:{type:new GraphQLNonNull(GraphQLID)}
}