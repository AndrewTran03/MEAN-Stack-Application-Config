import express from "express";

import { createUser, deleteUser, getUserById, getUsers, updateUser } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/api/user", getUsers);
router.get("/api/user/:id", getUserById);
router.post("/api/user", createUser);
router.put("/api/user/:id", updateUser);
router.delete("/api/user/:id", deleteUser);

export { router as UserRouter };
