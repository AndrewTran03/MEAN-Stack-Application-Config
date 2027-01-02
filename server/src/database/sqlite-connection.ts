import Database from "better-sqlite3";

import { LogField, LOGGER } from "../shared/logging/index.js";

function openSQLDatabase(): Database.Database {
  try {
    const sqlDatabase = new Database("./assets/SQL_database.db");
    sqlDatabase.pragma("journal_mode = WAL");
    LOGGER.info("Successfully initiated connection to SQLite");
    return sqlDatabase;
  } catch (err: unknown) {
    LOGGER.error(
      "Failed to connect to SQLite. Exiting now...",
      LogField.error(err instanceof Error ? err : new Error(String(err)))
    );
    process.exit(1);
  }
}

function closeSQLDatabase(sqlDatabase: Database.Database) {
  try {
    sqlDatabase.close();
    LOGGER.info("Successfully closed connection to SQLite");
  } catch (err: unknown) {
    LOGGER.error(
      "Failed to disconnect from SQLite.",
      LogField.error(err instanceof Error ? err : new Error(String(err)))
    );
  }
}

function ensureConnectionToSQLDatabase(): boolean {
  let sqlDatabase: Database.Database | null = null;
  try {
    sqlDatabase = openSQLDatabase();
    return sqlDatabase.open;
  } catch (err: unknown) {
    LOGGER.error("Error during SQLite connection", LogField.error(err instanceof Error ? err : new Error(String(err))));
    throw err;
  } finally {
    if (sqlDatabase != null) {
      closeSQLDatabase(sqlDatabase);
    }
  }
}

export { closeSQLDatabase, ensureConnectionToSQLDatabase, openSQLDatabase };
