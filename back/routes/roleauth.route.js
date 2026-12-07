import express from "express";
import { exchangeSsoToken, getMe } from "../controllers/roleauth.controller.js";
import { authenticatePlatformUser } from "../middlewares/auth.js";

const AuthRouter = express.Router()

AuthRouter.post('/sso', exchangeSsoToken)
AuthRouter.get('/me', authenticatePlatformUser, getMe)

export default AuthRouter
