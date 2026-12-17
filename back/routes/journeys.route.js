import express from "express";
import { createJourney, getJourneys, deleteJourney } from "../controllers/journeys.controller.js";
import { authenticatePlatformUser } from "../middlewares/auth.js";
import { allowRoles } from "../middlewares/allowRoles.js";

const JourneysRouter = express.Router()

JourneysRouter.post('/', authenticatePlatformUser, allowRoles('ADMIN', 'COACH'), createJourney);
JourneysRouter.get('/', authenticatePlatformUser, allowRoles('ADMIN', 'COACH'), getJourneys);
JourneysRouter.delete('/:id', authenticatePlatformUser, allowRoles('ADMIN', 'COACH'), deleteJourney);

export default JourneysRouter