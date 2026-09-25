import express from "express";
import { validateSessionToken } from "../controllers/sessions.controller.js";

const SessionsRouter = express.Router()

SessionsRouter.get("/:sessionToken/validate", validateSessionToken);

export default SessionsRouter