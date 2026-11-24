import express from "express";
import { completeStage, getSessionState, saveProgress, validateSessionToken } from "../controllers/sessions.controller.js";
import { requireSession } from "../middlewares/requireSession.js";

const router = express.Router()

router.get("/:sessionToken/validate", validateSessionToken);
router.get('/:sessionToken/state', requireSession, getSessionState);
router.post('/:sessionToken/stages/:stageNumber/complete', requireSession, completeStage);
router.patch('/:sessionToken/progress', requireSession, saveProgress);

export default router