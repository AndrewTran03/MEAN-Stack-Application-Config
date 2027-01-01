import { DataSource } from "typeorm";

import { LogField, LOGGER } from "../shared/logging/index.js";
import { Optional } from "../shared/types.js";
import { AppDataSourceTypeORM } from "./typeorm-data-source.js";

async function startDBConnection(): Promise<DataSource> {
  LOGGER.debug("Establishing MySQL connection (with TypeORM)...");

  try {
    const dataSource = await AppDataSourceTypeORM.initialize();
    LOGGER.debug("MySQL database connection established successfully.");
    return dataSource;
  } catch (error: unknown) {
    LOGGER.error(
      "Error connecting to the database",
      LogField.error(error instanceof Error ? error : new Error(String(error)))
    );
    throw error;
  }
}

async function closeDBConnection(connection: Optional<DataSource>): Promise<void> {
  LOGGER.trace(
    `Shutting down the MySQL connection (with TypeORM)...${
      connection != null ? " CONNECTION CURRENTLY ACTIVE!" : " No connection found currently."
    }`
  );
  await connection?.destroy();
  LOGGER.debug("MySQL database connection closed.");
}

export { closeDBConnection, startDBConnection };
