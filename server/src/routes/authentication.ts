import express from "express";

import { getAuthUsers, loginUser, registerUser } from "../controllers/authentication.controller.js";

const router = express.Router();

router.get("/api/auth/users", getAuthUsers);
router.post("/api/register", registerUser);
router.post("/api/login", loginUser);

export { router as userRouter };
