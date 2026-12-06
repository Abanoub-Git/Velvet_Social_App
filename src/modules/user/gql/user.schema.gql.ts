import { GraphQLString } from "graphql";
import * as UserGQLTypes from "./user.types.gql";
import * as UserGQLArgs from "./user.args.gql";
import { UserResolver, userResolver } from "./user.resolver";

export class UserGQLSchema {
    private userResolver : UserResolver
    constructor() { 
        this.userResolver = userResolver
    }

    registerQuery() {
        return {
            sayHi: {
                type: GraphQLString,
                args: { name: { type: GraphQLString } },
                resolve: (parent: unknown, args: { name: string }) => {
                    return args.name
                }
            },
            profile: {
                type: UserGQLTypes.userType,
                resolve: this.userResolver.profile
            },
            
        }
    }

    registerMutation() {
        return {
            welcome: {
                type: UserGQLTypes.sayHiType,
                args: UserGQLArgs.sayHi,
                resolve: userResolver.welcome
            }
        }
    }
}

export const userGQLSchema = new UserGQLSchema()