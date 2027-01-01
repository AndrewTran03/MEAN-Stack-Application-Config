import express from "express";

import {
  createSqlUser,
  deleteSqlUser,
  getSqlUsers,
  updateSqlUser
} from "../controllers/sql-authentication.controller.js";

// Demonstration on how to Use/Interact with a SQL Database (Insert, Delete, Update):
const router = express.Router();

router.get("/api/user", getSqlUsers);
router.post("/api/user", createSqlUser);
router.delete("/api/user", deleteSqlUser);
router.put("/api/user", updateSqlUser);

export { router as sqlUserRouter };
