import express from "express";

import {
  createSqlUser,
  deleteSqlUser,
  getSqlUserById,
  getSqlUsers,
  updateSqlUser
} from "../controllers/sql-authentication.controller.js";

// Demonstration on how to Use/Interact with a SQLite Database (CRUD + Transactions):
const router = express.Router();

router.get("/api/sql-users", getSqlUsers);
router.get("/api/sql-users/:id", getSqlUserById);
router.post("/api/sql-users", createSqlUser);
router.put("/api/sql-users/:id", updateSqlUser);
router.delete("/api/sql-users/:id", deleteSqlUser);

export { router as sqlUserRouter };
