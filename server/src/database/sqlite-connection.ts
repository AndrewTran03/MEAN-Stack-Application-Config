import sqlite3 from "sqlite3";

import { LogField, LOGGER } from "../shared/logging/index.js";

function openSQLDatabase(): sqlite3.Database {
  const sqlDatabase = new sqlite3.Database("./assets/SQL_database.db", (err) => {
    if (err != null) {
      LOGGER.error("Failed to connect to SQLite. Exiting now...", LogField.error(err));
      process.exit(1);
    }
    LOGGER.info("Successfully initiated connection to SQLite");
  });

  return sqlDatabase;
}

function closeSQLDatabase(sqlDatabase: sqlite3.Database) {
  sqlDatabase.close((err) => {
    if (err != null) {
      LOGGER.error("Failed to disconnect from SQLite.", LogField.error(err));
      return;
    }
    LOGGER.info("Successfully closed connection to SQLite");
  });
}

async function ensureConnectionToSQLDatabase(): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const sqlDatabase = openSQLDatabase();

    sqlDatabase.serialize(() => {
      resolve(true);
    });

    sqlDatabase.on("error", (err) => {
      LOGGER.error("Error during SQLite connection", LogField.error(err));
      reject(err);
    });
  });
}

export { closeSQLDatabase, ensureConnectionToSQLDatabase, openSQLDatabase };
