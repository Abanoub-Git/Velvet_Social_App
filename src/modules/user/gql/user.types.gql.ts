import { GraphQLObjectType, GraphQLString } from "graphql";

export const sayHiType = new GraphQLObjectType({
    name: "SayHiResponse",
    fields: {
        name: { type: GraphQLString }
    }
})