import { runInSQLTransaction, SQL_TRANSACTION_MODE, SQLTransactionOptions } from "../database/sqlite-connection.js";
import { AuthenticationUser, SQLUserDTO } from "../models/sql-auth.model.js";
import { UserAuthInput } from "../models/user-auth.model.js";
import { toSQLUserDTO } from "../shared/dto-mappers.js";
import { LogField, LOGGER } from "../shared/logging/index.js";
import { Optional } from "../shared/types.js";

export class SQLAuthenticationService {
  private readonly transactionDefaults: SQLTransactionOptions;

  public constructor(transactionDefaults: SQLTransactionOptions = {}) {
    this.transactionDefaults = transactionDefaults;
  }

  public getUsers(): SQLUserDTO[] {
    const getQuery = `SELECT id, username, password, user_level AS userLevel FROM AUTHENTICATION`;
    const rows = runInSQLTransaction((sqlDatabase) => sqlDatabase.prepare<[], AuthenticationUser>(getQuery).all(), {
      ...this.transactionDefaults,
      mode: SQL_TRANSACTION_MODE.DEFERRED
    });
    return rows.map(toSQLUserDTO);
  }

  public getUserById(userId: number): Optional<SQLUserDTO> {
    const getByIdQuery = `SELECT id, username, password, user_level AS userLevel FROM AUTHENTICATION WHERE id = ?`;
    const row = runInSQLTransaction(
      (sqlDatabase) => sqlDatabase.prepare<[number], AuthenticationUser>(getByIdQuery).get(userId),
      {
        ...this.transactionDefaults,
        mode: SQL_TRANSACTION_MODE.DEFERRED
      }
    );
    return row != null ? toSQLUserDTO(row) : null;
  }

  public insertUser(insertFields: UserAuthInput): SQLUserDTO {
    const insertQuery = `INSERT INTO AUTHENTICATION (username, password, user_level) VALUES (?, ?, ?)`;
    const insertedId = runInSQLTransaction((sqlDatabase) => {
      const result = sqlDatabase
        .prepare(insertQuery)
        .run(insertFields.username, insertFields.password, insertFields.userLevel);
      return Number(result.lastInsertRowid);
    }, this.transactionDefaults);
    LOGGER.info("Successfully inserted into SQL database", LogField.int("id", insertedId));
    return {
      id: insertedId,
      username: insertFields.username,
      userLevel: insertFields.userLevel
    };
  }

  public insertUsers(users: readonly UserAuthInput[]): SQLUserDTO[] {
    const insertQuery = `INSERT INTO AUTHENTICATION (username, password, user_level) VALUES (?, ?, ?)`;
    const createdUsers = runInSQLTransaction((sqlDatabase) => {
      const statement = sqlDatabase.prepare(insertQuery);
      const created: SQLUserDTO[] = [];
      for (const user of users) {
        const result = statement.run(user.username, user.password, user.userLevel);
        created.push({
          id: Number(result.lastInsertRowid),
          username: user.username,
          userLevel: user.userLevel
        });
      }
      return created;
    }, this.transactionDefaults);
    LOGGER.info("Successfully batch-inserted into SQL database", LogField.int("count", users.length));
    return createdUsers;
  }

  public updateUser(updateUserId: number, updateFields: UserAuthInput): Optional<SQLUserDTO> {
    const updateQuery = `UPDATE AUTHENTICATION SET username = ?, password = ?, user_level = ? WHERE id = ?`;
    const changes = runInSQLTransaction((sqlDatabase) => {
      const result = sqlDatabase
        .prepare(updateQuery)
        .run(updateFields.username, updateFields.password, updateFields.userLevel, updateUserId);
      return result.changes;
    }, this.transactionDefaults);
    if (changes === 0) {
      return null;
    }

    LOGGER.info("Successfully updated SQL database", LogField.int("id", updateUserId));
    return {
      id: updateUserId,
      username: updateFields.username,
      userLevel: updateFields.userLevel
    };
  }

  public deleteUser(deleteUserId: number): boolean {
    const deleteQuery = `DELETE FROM AUTHENTICATION WHERE id = ?`;
    const changes = runInSQLTransaction((sqlDatabase) => {
      const result = sqlDatabase.prepare(deleteQuery).run(deleteUserId);
      return result.changes;
    }, this.transactionDefaults);
    if (changes === 0) {
      return false;
    }

    LOGGER.info("Successfully deleted from SQL database", LogField.int("id", deleteUserId));
    return true;
  }
}

export const sqlAuthenticationService = new SQLAuthenticationService();
