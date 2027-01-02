import { AuthenticationUser, UserAuth } from "../../assets/types.js";
import { runInSQLTransaction, SQL_TRANSACTION_MODE, SQLTransactionOptions } from "../database/sqlite-connection.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

export class SQLAuthenticationService {
  private readonly transactionDefaults: SQLTransactionOptions;

  public constructor(transactionDefaults: SQLTransactionOptions = {}) {
    this.transactionDefaults = transactionDefaults;
  }

  public getUsers(): AuthenticationUser[] | null {
    const getQuery = `SELECT id, username, password, user_level AS userLevel FROM AUTHENTICATION`;
    try {
      return runInSQLTransaction((sqlDatabase) => sqlDatabase.prepare<[], AuthenticationUser>(getQuery).all(), {
        ...this.transactionDefaults,
        mode: SQL_TRANSACTION_MODE.DEFERRED
      });
    } catch (err: unknown) {
      LOGGER.error("Failed to fetch SQL users", LogField.error(err instanceof Error ? err : new Error(String(err))));
      return null;
    }
  }

  public insertUser(insertFields: UserAuth): boolean {
    const insertQuery = `INSERT INTO AUTHENTICATION (username, password, user_level) VALUES (?, ?, ?)`;
    try {
      runInSQLTransaction((sqlDatabase) => {
        sqlDatabase.prepare(insertQuery).run(insertFields.username, insertFields.password, insertFields.userLevel);
      }, this.transactionDefaults);
      LOGGER.info("Successfully inserted into SQL database");
      return true;
    } catch (err: unknown) {
      LOGGER.error("Failed to insert SQL user", LogField.error(err instanceof Error ? err : new Error(String(err))));
      return false;
    }
  }

  public insertUsers(users: readonly UserAuth[]): boolean {
    const insertQuery = `INSERT INTO AUTHENTICATION (username, password, user_level) VALUES (?, ?, ?)`;
    try {
      runInSQLTransaction((sqlDatabase) => {
        const statement = sqlDatabase.prepare(insertQuery);
        for (const user of users) {
          statement.run(user.username, user.password, user.userLevel);
        }
      }, this.transactionDefaults);
      LOGGER.info("Successfully batch-inserted into SQL database", LogField.int("count", users.length));
      return true;
    } catch (err: unknown) {
      LOGGER.error(
        "Failed to batch-insert SQL users",
        LogField.error(err instanceof Error ? err : new Error(String(err)))
      );
      return false;
    }
  }

  public deleteUser(deleteUserId: number): boolean {
    const deleteQuery = `DELETE FROM AUTHENTICATION WHERE id = ?`;
    try {
      runInSQLTransaction((sqlDatabase) => {
        sqlDatabase.prepare(deleteQuery).run(deleteUserId);
      }, this.transactionDefaults);
      LOGGER.info("Successfully deleted from SQL database", LogField.int("id", deleteUserId));
      return true;
    } catch (err: unknown) {
      LOGGER.error("Failed to delete SQL user", LogField.error(err instanceof Error ? err : new Error(String(err))));
      return false;
    }
  }

  public updateUser(updateUserId: number, updateFields: UserAuth): boolean {
    const updateQuery = `UPDATE AUTHENTICATION SET username = ?, password = ?, user_level = ? WHERE id = ?`;
    try {
      runInSQLTransaction((sqlDatabase) => {
        sqlDatabase
          .prepare(updateQuery)
          .run(updateFields.username, updateFields.password, updateFields.userLevel, updateUserId);
      }, this.transactionDefaults);
      LOGGER.info("Successfully updated SQL database", LogField.int("id", updateUserId));
      return true;
    } catch (err: unknown) {
      LOGGER.error("Failed to update SQL user", LogField.error(err instanceof Error ? err : new Error(String(err))));
      return false;
    }
  }
}

export const sqlAuthenticationService = new SQLAuthenticationService();
