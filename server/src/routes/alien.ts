import express from "express";

import { createAlien, deleteAlien, getAlienById, getAliens, updateAlien } from "../controllers/alien.controller.js";

const router = express.Router();

router.get("/api/alien", getAliens);
router.get("/api/alien/:id", getAlienById);
router.post("/api/alien", createAlien);
router.put("/api/alien/:id", updateAlien);
router.delete("/api/alien/:id", deleteAlien);

export { router as alienRouter };
