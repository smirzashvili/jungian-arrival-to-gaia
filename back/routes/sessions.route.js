import express from "express";
import { getSessionState, validateSessionToken } from "../controllers/sessions.controller.js";
import { requireSession } from "../middlewares/requireSession.js";

const router = express.Router()

router.get("/:sessionToken/validate", validateSessionToken);
router.get('/:sessionToken/state', requireSession, getSessionState);

export default router