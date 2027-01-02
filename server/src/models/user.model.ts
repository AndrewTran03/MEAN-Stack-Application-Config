import { Prettify } from "../shared/types.js";

export type UserInput = {
  firstName: string;
  lastName: string;
  age: number;
  isActive: boolean;
};

export type UserDTO = Prettify<
  UserInput & {
    id: number;
    createdAt: string;
    updatedAt: string;
  }
>;
