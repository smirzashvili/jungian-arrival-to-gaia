import express from "express";
import { createJourney, getJourneys } from "../controllers/journeys.controller.js";

const JourneysRouter = express.Router()

JourneysRouter.post('/', createJourney)
JourneysRouter.get('/', getJourneys)

export default JourneysRouter