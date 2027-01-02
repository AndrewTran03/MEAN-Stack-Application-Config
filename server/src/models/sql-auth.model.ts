import { Prettify } from "../shared/types.js";
import { UserAuthInput } from "./user-auth.model.js";

export type AuthenticationUser = Prettify<
  UserAuthInput & {
    id: number;
  }
>;

export type SQLUserDTO = {
  id: number;
  username: string;
  userLevel: string;
};
