import "reflect-metadata";

import { DataSource, type DataSourceOptions } from "typeorm";

import { ENTITIES } from "../entities/index.js";
import { MIGRATIONS } from "../migrations/index.js";

function createDataSourceOptions(): DataSourceOptions {
  const isDev = process.env["NODE_ENV"] === "development";
  const port = Number(process.env["DB_PORT"] ?? 3306);

  return {
    type: "mysql",
    host: process.env["DB_HOST"] ?? "localhost",
    port: Number.isNaN(port) ? 3306 : port,
    username: process.env["DB_USERNAME"] ?? "root",
    password: process.env["DB_PASSWORD"] ?? "",
    database: process.env["DB_NAME"] ?? "DB",
    synchronize: isDev,
    logging: isDev,
    connectTimeout: 30_000,
    extra: isDev ? { allowPublicKeyRetrieval: true } : {},
    entities: ENTITIES,
    migrations: MIGRATIONS,
    subscribers: []
  };
}

export const AppDataSourceTypeORM = new DataSource(createDataSourceOptions());
