
import express from 'express';
import OpenAI from 'openai';
import { generateCoin } from '../controllers/coins.controller.js';

const CoinsRouter = express.Router()

CoinsRouter.post('/generate', generateCoin);

export default CoinsRouter;
