import express from "express";
import { createJourney, getJourneys, deleteJourney } from "../controllers/journeys.controller.js";
import { authenticatePlatformUser } from "../middlewares/auth.js";
import { allowRoles } from "../middlewares/allowRoles.js";

const JourneysRouter = express.Router()

JourneysRouter.post('/', createJourney)
JourneysRouter.get('/', getJourneys)
JourneysRouter.delete('/:id', authenticatePlatformUser, deleteJourney);

export default JourneysRouter