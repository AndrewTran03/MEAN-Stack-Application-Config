import { AuthenticationUser, UserAuth } from "../../assets/types.js";
import { closeSQLDatabase, openSQLDatabase } from "../database/sqlite-connection.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

class SqlAuthenticationService {
  public getUsers(): AuthenticationUser[] | null {
    const sqlDatabase = openSQLDatabase();

    const getQuery = `SELECT id, username, password, user_level AS userLevel FROM AUTHENTICATION`;
    try {
      return sqlDatabase.prepare<[], AuthenticationUser>(getQuery).all();
    } catch (err: unknown) {
      LOGGER.error("Failed to fetch SQL users", LogField.error(err instanceof Error ? err : new Error(String(err))));
      return null;
    } finally {
      closeSQLDatabase(sqlDatabase);
    }
  }

  public insertUser(insertFields: UserAuth): boolean {
    const sqlDatabase = openSQLDatabase();

    const insertQuery = `INSERT INTO AUTHENTICATION (username, password, user_level) VALUES (?, ?, ?)`;
    try {
      sqlDatabase.prepare(insertQuery).run(insertFields.username, insertFields.password, insertFields.userLevel);
      LOGGER.info("Successfully inserted into SQL database");
      return true;
    } catch (err: unknown) {
      LOGGER.error("Failed to insert SQL user", LogField.error(err instanceof Error ? err : new Error(String(err))));
      return false;
    } finally {
      closeSQLDatabase(sqlDatabase);
    }
  }

  public deleteUser(deleteUserId: number): boolean {
    const sqlDatabase = openSQLDatabase();

    const deleteQuery = `DELETE FROM AUTHENTICATION WHERE id = ?`;
    try {
      sqlDatabase.prepare(deleteQuery).run(deleteUserId);
      LOGGER.info("Successfully deleted from SQL database", LogField.int("id", deleteUserId));
      return true;
    } catch (err: unknown) {
      LOGGER.error("Failed to delete SQL user", LogField.error(err instanceof Error ? err : new Error(String(err))));
      return false;
    } finally {
      closeSQLDatabase(sqlDatabase);
    }
  }

  public updateUser(updateUserId: number, updateFields: UserAuth): boolean {
    const sqlDatabase = openSQLDatabase();

    const updateQuery = `UPDATE AUTHENTICATION SET username = ?, password = ?, user_level = ? WHERE id = ?`;
    try {
      sqlDatabase
        .prepare(updateQuery)
        .run(updateFields.username, updateFields.password, updateFields.userLevel, updateUserId);
      LOGGER.info("Successfully updated SQL database", LogField.int("id", updateUserId));
      return true;
    } catch (err: unknown) {
      LOGGER.error("Failed to update SQL user", LogField.error(err instanceof Error ? err : new Error(String(err))));
      return false;
    } finally {
      closeSQLDatabase(sqlDatabase);
    }
  }
}

export const sqlAuthenticationService = new SqlAuthenticationService();
