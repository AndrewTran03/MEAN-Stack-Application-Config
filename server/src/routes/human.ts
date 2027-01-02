import express from "express";

import { createHuman, deleteHuman, getHumanById, getHumans, updateHuman } from "../controllers/human.controller.js";

const router = express.Router();

router.get("/api/human", getHumans);
router.get("/api/human/:id", getHumanById);
router.post("/api/human", createHuman);
router.put("/api/human/:id", updateHuman);
router.delete("/api/human/:id", deleteHuman);

export { router as humanRouter };
