import { RoleEnum, TokenTypeEnum } from "../enum";
import { bearerAuth } from "../../middleware";
import { HUser } from "../../DB/model";
import { JwtPayloadType } from "../service";
import { ForbiddenException, toGQLError } from "../exception";

//Authentication for GQL
export const GQLAuthentication = async ({ctx,tokenType=TokenTypeEnum.ACCESS}:{ctx:any;tokenType?:TokenTypeEnum;}):Promise<{user:HUser;payload:JwtPayloadType}>=>{
    await bearerAuth({ req : ctx.req , tokenType}) //kda wslt lluser ka auth
    const { user, payload } = ctx.req  //kda a2dr awsl lldata bta3to
    return { user, payload }
};



//Authorization for GQL
export const GQLAuthorization = (accessRole: RoleEnum, user: HUser) => {
    if (user.role < accessRole) {
        throw toGQLError(new ForbiddenException("Not allowed"));
    }
};


//Authorization for Socket
export const SocketAuthorization = (accessRole: RoleEnum, user: HUser) => {
    if (user.role < accessRole) {
        throw new ForbiddenException("Not allowed");
    }
};


//ana 3mlto hna 3shan hnst5dmo kteer fa bdl ma nktbo kza mra