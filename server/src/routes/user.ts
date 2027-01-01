import express from "express";

import { createUser, getUsers } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/api/user", getUsers);
router.post("/api/user", createUser);

export { router as UserRouter };
