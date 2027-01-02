import Database from "better-sqlite3";

import { LogField, LOGGER } from "../shared/logging/index.js";

const DEFAULT_SQLITE_DB_PATH = "./assets/SQL_database.db";
const DEFAULT_BUSY_TIMEOUT_MS = 5000;

const SQL_TRANSACTION_MODE = {
  DEFERRED: "deferred",
  IMMEDIATE: "immediate",
  EXCLUSIVE: "exclusive"
} as const;
type SQLTransactionMode = (typeof SQL_TRANSACTION_MODE)[keyof typeof SQL_TRANSACTION_MODE];

type SQLTransactionOptions = {
  dbPath?: string;
  mode?: SQLTransactionMode;
  sqlDatabase?: Database.Database;
};

function openSQLDatabase(dbPath = DEFAULT_SQLITE_DB_PATH): Database.Database {
  try {
    const sqlDatabase = new Database(dbPath);
    sqlDatabase.pragma("journal_mode = WAL");
    sqlDatabase.pragma(`busy_timeout = ${DEFAULT_BUSY_TIMEOUT_MS}`);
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

function ensureConnectionToSQLDatabase(dbPath = DEFAULT_SQLITE_DB_PATH): boolean {
  let sqlDatabase: Database.Database | null = null;
  try {
    sqlDatabase = openSQLDatabase(dbPath);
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

/**
 * Executes a callback inside a `better-sqlite3` transaction, automatically
 * committing on return and rolling back on error.
 */
function runInSQLTransaction<T>(callback: (sqlDatabase: Database.Database) => T, options?: SQLTransactionOptions): T {
  const shouldManageConnection = options?.sqlDatabase == null;
  const sqlDatabase = options?.sqlDatabase ?? openSQLDatabase(options?.dbPath);
  const mode = options?.mode ?? SQL_TRANSACTION_MODE.IMMEDIATE;

  try {
    const transaction = sqlDatabase.transaction(() => callback(sqlDatabase));
    switch (mode) {
      case SQL_TRANSACTION_MODE.DEFERRED:
        return transaction.deferred();
      case SQL_TRANSACTION_MODE.EXCLUSIVE:
        return transaction.exclusive();
      case SQL_TRANSACTION_MODE.IMMEDIATE:
      default:
        return transaction.immediate();
    }
  } finally {
    if (shouldManageConnection) {
      closeSQLDatabase(sqlDatabase);
    }
  }
}

export { closeSQLDatabase, ensureConnectionToSQLDatabase, openSQLDatabase, runInSQLTransaction, SQL_TRANSACTION_MODE };
export type { SQLTransactionMode, SQLTransactionOptions };
