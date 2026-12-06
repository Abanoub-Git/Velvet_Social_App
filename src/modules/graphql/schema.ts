import { GraphQLObjectType, GraphQLSchema } from "graphql";
import { userGQLSchema } from "../user";
import { postGQLSchema } from "../post";

const query = new GraphQLObjectType({
    name: "Root_Schema_Query",
    description: "Optionalm text to describe object",
    fields: {
        ...userGQLSchema.registerQuery(),
        ...postGQLSchema.registerQuery(),
        //...commentGQLSchema.registerQuery(),
    }
})



const mutation = new GraphQLObjectType({
    name: "Root_Schema_Mutation",
    description: "",
    fields: {
        ...userGQLSchema.registerMutation(),
        ...postGQLSchema.registerMutation(),
        //...commentGQLSchema.registerMutation(),
    }
})


export const schema = new GraphQLSchema({ query, mutation })


//bgm3 hna alqueries w almutations kolha tb leh 3shan 3aiz schema wa7da 3la endpoint wa7da 