import express from "express";

import { createHuman, deleteHuman, getHumans, updateHuman } from "../controllers/human.controller.js";

const router = express.Router();

router.get("/api/human", getHumans);
router.post("/api/human", createHuman);
router.put("/api/human", updateHuman);
router.delete("/api/human", deleteHuman);

export { router as humanRouter };
