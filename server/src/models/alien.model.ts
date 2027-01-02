import config from "config";
import mongoose from "mongoose";

import { EntityTimestamps, Prettify } from "../shared/types.js";

export type AlienBase = {
  name: string;
  tech: string;
  age: number;
  sub: boolean;
};

export type AlienDTO = Prettify<EntityTimestamps & AlienBase>;

const mongoDBName = config.get<string>("mongoDatabaseName");
const alienMongoCollectionName = config.get<string>("alienMongoCollectionName");

const AlienSchema = new mongoose.Schema<AlienBase>(
  {
    name: {
      type: String,
      required: true
    },
    tech: {
      type: String,
      required: true
    },
    age: {
      type: Number,
      required: true
    },
    sub: {
      type: Boolean,
      required: true,
      default: false
    }
  },
  {
    timestamps: {
      createdAt: "created_date",
      updatedAt: "updated_date"
    },
    collection: alienMongoCollectionName
  }
);

const AlienModel = mongoose.model<AlienBase>(`${mongoDBName}_Alien`, AlienSchema);

export { AlienModel, alienMongoCollectionName };
