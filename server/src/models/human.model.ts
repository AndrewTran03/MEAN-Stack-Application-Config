import config from "config";
import mongoose from "mongoose";

import { EntityTimestamps, Prettify } from "../shared/types.js";

export type HumanBase = {
  name: string;
  personality: string;
  age: number;
  isACitizen: boolean;
};

export type HumanDTO = Prettify<EntityTimestamps & HumanBase>;

const mongoDBName = config.get<string>("mongoDatabaseName");
const humanMongoCollectionName = config.get<string>("humanMongoCollectionName");

const HumanSchema = new mongoose.Schema<HumanBase>(
  {
    name: {
      type: String,
      required: true
    },
    personality: {
      type: String,
      required: true
    },
    age: {
      type: Number,
      required: true
    },
    isACitizen: {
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
    collection: humanMongoCollectionName
  }
);

const HumanModel = mongoose.model<HumanBase>(`${mongoDBName}_Human`, HumanSchema);

export { HumanModel, humanMongoCollectionName };
