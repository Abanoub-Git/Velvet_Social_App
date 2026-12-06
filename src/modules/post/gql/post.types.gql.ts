import { GraphQLBoolean, GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { PrivacyEnum, ReactionEnum } from "../../../common/enum";
import { userType } from "../../user";


export const PrivacyGQLEnum = new GraphQLEnumType({
    name: "PrivacyEnum",
    values: {
        PUBLIC: { value: PrivacyEnum.PUBLIC },
        ONLY_ME: { value: PrivacyEnum.ONLY_ME },
        FRIENDS: { value: PrivacyEnum.FRIENDS }
    }
});


export const ReactionGQLEnum = new GraphQLEnumType({
    name: "ReactionEnum",
    values: {
        LIKE: { value: ReactionEnum.LIKE },
        LOVE: { value: ReactionEnum.LOVE },
        HAPPY: { value: ReactionEnum.HAPPY },
        SAD: { value: ReactionEnum.SAD }
    }
});


const oneReactionType = new GraphQLObjectType({
    name: "OneReactionResponse",
    fields: {
        _id: { type: new GraphQLNonNull(GraphQLID) },
        createdBy: { type: new GraphQLNonNull(userType) },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },
        emoji: { type: new GraphQLNonNull(ReactionGQLEnum) },
    }
});



export const onePostType = new GraphQLObjectType({
    name: "OnePostResponse",
    fields: {
        _id: { type: new GraphQLNonNull(GraphQLID) },
        folderId: { type: new GraphQLNonNull(GraphQLInt) },
        content: { type: GraphQLString },
        attachments: { type: new GraphQLList(GraphQLString) },
        createdBy: { type: new GraphQLNonNull(userType) },
        mentions: { type: new GraphQLList(userType) },
        sharedBy: { type: new GraphQLList(userType) },
        allowShare: { type: new GraphQLNonNull(GraphQLBoolean) },
        privacy: { type: new GraphQLNonNull(PrivacyGQLEnum) },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },
        reactions:{ type: new GraphQLList(oneReactionType) }, 
    }
});



