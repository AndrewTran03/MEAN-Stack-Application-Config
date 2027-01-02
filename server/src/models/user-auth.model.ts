import config from "config";
import mongoose from "mongoose";

import { EntityTimestamps, Prettify } from "../shared/types.js";

export type UserAuthInput = {
  username: string;
  password: string;
  userLevel: string;
};

export type AuthUserDTO = Prettify<
  EntityTimestamps & {
    username: string;
    userLevel: string;
  }
>;

const mongoDBName = config.get<string>("mongoDatabaseName");
const userAuthMongoCollectionName = config.get<string>("authMongoCollectionName");

const UserAuthSchema = new mongoose.Schema<UserAuthInput>(
  {
    username: {
      type: String,
      required: true
    },
    password: {
      type: String,
      required: true
    },
    userLevel: {
      type: String,
      required: true,
      default: "REGULAR"
    }
  },
  {
    timestamps: {
      createdAt: "created_date",
      updatedAt: "updated_date"
    },
    collection: userAuthMongoCollectionName
  }
);

const UserAuthModel = mongoose.model<UserAuthInput>(`${mongoDBName}_UserAuth`, UserAuthSchema);

export { UserAuthModel, userAuthMongoCollectionName };
