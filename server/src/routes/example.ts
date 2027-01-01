import express from "express";

import { createExample, getExample } from "../controllers/example.controller.js";

const router = express.Router();

router.get("/api/example", getExample);
router.post("/api/example", createExample);

export { router as exampleRouter };
