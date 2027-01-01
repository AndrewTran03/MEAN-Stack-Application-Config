import { UserAuth } from "../../assets/types.js";
import { closeSQLDatabase, openSQLDatabase } from "../database/sqlite-connection.js";
import { LogField, LOGGER } from "../shared/logging/index.js";

class SqlAuthenticationService {
  public async getUsers() {
    const sqlDatabase = openSQLDatabase();

    const getQuery = `SELECT * FROM AUTHENTICATION`;
    try {
      const rows = await new Promise((resolve, reject) => {
        sqlDatabase.all(getQuery, [], (err, queryRows) => {
          if (err != null) {
            reject(err);
            return;
          }
          resolve(queryRows);
        });
      });
      return rows;
    } catch (err: unknown) {
      LOGGER.error("Failed to fetch SQL users", LogField.error(err instanceof Error ? err : new Error(String(err))));
    } finally {
      closeSQLDatabase(sqlDatabase);
    }

    return null;
  }

  public insertUser(insertFields: UserAuth): boolean {
    const sqlDatabase = openSQLDatabase();

    const insertQuery = `INSERT INTO AUTHENTICATION (username, password, user_level) VALUES (?, ?, ?)`;
    sqlDatabase.run(insertQuery, [insertFields.username, insertFields.password, insertFields.user_level], (err) => {
      if (err != null) {
        LOGGER.error("Failed to insert SQL user", LogField.error(err));
        return;
      }
      LOGGER.info("Successfully inserted into SQL database");
    });

    closeSQLDatabase(sqlDatabase);
    return true;
  }

  public deleteUser(deleteUserId: number): boolean {
    const sqlDatabase = openSQLDatabase();

    const deleteQuery = `DELETE FROM AUTHENTICATION WHERE id = (?)`;
    sqlDatabase.run(deleteQuery, [deleteUserId], (err) => {
      if (err != null) {
        LOGGER.error("Failed to delete SQL user", LogField.error(err));
        return;
      }
      LOGGER.info("Successfully deleted from SQL database", LogField.int("id", deleteUserId));
    });

    closeSQLDatabase(sqlDatabase);
    return true;
  }

  public updateUser(updateUserId: number, updateFields: UserAuth): boolean {
    const sqlDatabase = openSQLDatabase();

    const updateQuery = `UPDATE AUTHENTICATION SET username = (?), password = (?), user_level = (?) WHERE id = (?)`;
    sqlDatabase.run(
      updateQuery,
      [updateFields.username, updateFields.password, updateFields.user_level, updateUserId],
      (err) => {
        if (err != null) {
          LOGGER.error("Failed to update SQL user", LogField.error(err));
          return;
        }
        LOGGER.info("Successfully updated SQL database", LogField.int("id", updateUserId));
      }
    );

    closeSQLDatabase(sqlDatabase);
    return true;
  }
}

export const sqlAuthenticationService = new SqlAuthenticationService();
