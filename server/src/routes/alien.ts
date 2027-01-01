import express from "express";

import { createAlien, deleteAlien, getAliens, updateAlien } from "../controllers/alien.controller.js";

const router = express.Router();

router.get("/api/alien", getAliens);
router.post("/api/alien", createAlien);
router.put("/api/alien", updateAlien);
router.delete("/api/alien/:_id", deleteAlien);

export { router as alienRouter };
