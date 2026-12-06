import { GraphQLEnumType, GraphQLID, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { GenderEnum, ProfileVisibilityEnum, ProviderEnum, RoleEnum } from "../../../common/enum";


//kona 3amlnha 3shan lazm yob2a fe query f GQL
export const sayHiType = new GraphQLObjectType({
    name: "SayHiResponse",
    fields: {
        name: { type: GraphQLString }
    }
})




//Enum registers 
export const GenderGraphQLEnum = new GraphQLEnumType({
    name: "GenderEnum",
    values: {
        MALE: { value: GenderEnum.MALE },
        FEMALE: { value: GenderEnum.FEMALE }
    }
});

export const RoleGraphQLEnum = new GraphQLEnumType({
    name: "RoleEnum",
    values: {
        USER: { value: RoleEnum.USER },
        ADMIN: { value: RoleEnum.ADMIN }
    }
});

export const ProviderGraphQLEnum = new GraphQLEnumType({
    name: "ProviderEnum",
    values: {
        SYSTEM: { value: ProviderEnum.SYSTEM },
        GOOGLE: { value: ProviderEnum.GOOGLE }
    }
});

export const ProfileVisibilityGraphQLEnum = new GraphQLEnumType({
    name: "ProfileVisibilityEnum",
    values: {
        PUBLIC: { value: ProfileVisibilityEnum.PUBLIC },
        PRIVATE: { value: ProfileVisibilityEnum.PRIVATE }
    }
});


//types of getting user profile
export const userType : GraphQLObjectType = new GraphQLObjectType({
    name: "OneUserType",
    fields:() => ({
        _id: { type: new GraphQLNonNull(GraphQLID) },
        changeStatusAt: { type: GraphQLString },
        firstName: { type: new GraphQLNonNull(GraphQLString) },
        lastName: { type: new GraphQLNonNull(GraphQLString) },
        username: { type: GraphQLString },
        email: { type: new GraphQLNonNull(GraphQLString) },
        password: { type: GraphQLString },
        phone: { type: GraphQLString },
        DOB: { type: GraphQLString },
        confirmEmail: { type: GraphQLString },
        image: { type: GraphQLString },
        coverImage: { type: new GraphQLList(GraphQLString) },
        changeCredentialsTime: { type: GraphQLString },
        createdAt: { type: GraphQLString },
        updatedAt: { type: GraphQLString },

        gender: { type: new GraphQLNonNull(GenderGraphQLEnum) },
        role: { type: new GraphQLNonNull(RoleGraphQLEnum) },
        provider: { type: new GraphQLNonNull(ProviderGraphQLEnum) },
        profileVisibility : { type: new GraphQLNonNull(ProfileVisibilityGraphQLEnum) },

        friends: {type: new GraphQLList(userType)} //baltri2a di 
    }),
})