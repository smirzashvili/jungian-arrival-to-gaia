import express from "express";
import { createJourney, getJourneys } from "../controllers/journeys.controller.js";
import { authenticatePlatformUser } from "../middlewares/auth.js";
import { allowRoles } from "../middlewares/allowRoles.js";

const JourneysRouter = express.Router()

JourneysRouter.post('/', authenticatePlatformUser, allowRoles('ADMIN', 'COACH'), createJourney)
JourneysRouter.get('/', authenticatePlatformUser, allowRoles('ADMIN', 'COACH'), getJourneys)

export default JourneysRouter