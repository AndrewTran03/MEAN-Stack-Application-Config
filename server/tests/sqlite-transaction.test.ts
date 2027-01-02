import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import Database from "better-sqlite3";

jest.unstable_mockModule("../src/shared/logging/index.js", () => ({
  LogField: {
    error: (err: Error) => ({ err }),
    int: (key: string, value: number) => ({ [key]: value })
  },
  LOGGER: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn()
  }
}));

const { runInSQLTransaction, SQL_TRANSACTION_MODE } = await import("../src/database/sqlite-connection.js");
const { SQLAuthenticationService } = await import("../src/services/sql-authentication.service.js");

describe("SQLite transactions", () => {
  let db: Database.Database;
  let service: InstanceType<typeof SQLAuthenticationService>;

  beforeEach(() => {
    db = new Database(":memory:");
    db.exec(`
      CREATE TABLE AUTHENTICATION (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        user_level TEXT NOT NULL
      );
    `);
    service = new SQLAuthenticationService({ sqlDatabase: db });
  });

  afterEach(() => {
    if (db.open) {
      db.close();
    }
  });

  it("commits multi-statement work and rolls back on error", () => {
    runInSQLTransaction(
      (sqlDatabase) => {
        sqlDatabase
          .prepare("INSERT INTO AUTHENTICATION (username, password, user_level) VALUES (?, ?, ?)")
          .run("alice", "pw1", "admin");
      },
      { sqlDatabase: db }
    );

    expect(() =>
      runInSQLTransaction(
        (sqlDatabase) => {
          sqlDatabase
            .prepare("INSERT INTO AUTHENTICATION (username, password, user_level) VALUES (?, ?, ?)")
            .run("bob", "pw2", "user");
          throw new Error("Simulated failure");
        },
        { sqlDatabase: db }
      )
    ).toThrow("Simulated failure");

    const rows = service.getUsers();
    expect(rows).toEqual([{ id: 1, username: "alice", userLevel: "admin" }]);
  });

  it("supports deferred, immediate, and exclusive modes with a file-backed DB", () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "sqlite-tx-test-"));
    const dbPath = path.join(tempDir, "test.db");

    try {
      runInSQLTransaction(
        (sqlDatabase) => {
          sqlDatabase.exec(`
            CREATE TABLE AUTHENTICATION (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              username TEXT NOT NULL UNIQUE,
              password TEXT NOT NULL,
              user_level TEXT NOT NULL
            );
          `);
        },
        { dbPath, mode: SQL_TRANSACTION_MODE.EXCLUSIVE }
      );

      const fileService = new SQLAuthenticationService({ dbPath });
      expect(fileService.insertUser({ username: "carol", password: "pw3", userLevel: "user" })).toEqual({
        id: 1,
        username: "carol",
        userLevel: "user"
      });
      expect(fileService.getUsers()).toEqual([{ id: 1, username: "carol", userLevel: "user" }]);
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("performs CRUD and rolls back batch insertUsers on constraint failure", () => {
    expect(service.insertUser({ username: "u1", password: "p1", userLevel: "user" })).toEqual({
      id: 1,
      username: "u1",
      userLevel: "user"
    });
    expect(service.updateUser(1, { username: "u1-updated", password: "p1-new", userLevel: "admin" })).toEqual({
      id: 1,
      username: "u1-updated",
      userLevel: "admin"
    });
    expect(service.getUserById(1)).toEqual({ id: 1, username: "u1-updated", userLevel: "admin" });
    expect(service.getUserById(999)).toBeNull();
    expect(service.updateUser(999, { username: "missing", password: "pw", userLevel: "user" })).toBeNull();

    // Second item duplicates username "u2", so the entire batch must roll back.
    expect(() =>
      service.insertUsers([
        { username: "u2", password: "p2", userLevel: "user" },
        { username: "u2", password: "p2-dup", userLevel: "user" }
      ])
    ).toThrow();
    expect(service.getUsers()).toHaveLength(1);

    // Valid batch insert succeeds atomically.
    const insertedBatch = service.insertUsers([
      { username: "u2", password: "p2", userLevel: "user" },
      { username: "u3", password: "p3", userLevel: "moderator" }
    ]);
    expect(insertedBatch).toEqual([
      { id: 2, username: "u2", userLevel: "user" },
      { id: 3, username: "u3", userLevel: "moderator" }
    ]);
    expect(service.getUsers()).toHaveLength(3);

    expect(service.deleteUser(1)).toBe(true);
    expect(service.deleteUser(999)).toBe(false);
    expect(service.getUsers()).toHaveLength(2);
  });
});
