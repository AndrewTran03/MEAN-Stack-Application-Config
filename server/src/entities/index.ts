import { BaseDataSourcePropertyOptions } from "../database/typeorm-types.js";
import { User } from "./user.entity.js";

export const ENTITIES: BaseDataSourcePropertyOptions<"entities"> = [User];
