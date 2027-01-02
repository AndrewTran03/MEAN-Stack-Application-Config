import express from "express";

import { alienRouter } from "./alien.js";
import { userRouter } from "./authentication.js";
import { exampleRouter } from "./example.js";
import { humanRouter } from "./human.js";
import { sqlUserRouter } from "./sql-authentication.js";
import { UserRouter } from "./user.js";

const router = express.Router();

router.use(exampleRouter);
router.use(alienRouter);
router.use(userRouter);
router.use(humanRouter);
router.use(sqlUserRouter);
router.use(UserRouter);

export default router;
