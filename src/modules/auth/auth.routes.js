import { Router } from 'express';
import { login, getMe } from './auth.controller.js';
import { loginSchema } from './auth.validation.js';
import { validate } from '../../common/middlewares/validate.middleware.js';
import { protect } from '../../common/middlewares/auth.middleware.js';

const authRouter = Router();

authRouter.post('/login', validate(loginSchema), login);
authRouter.get('/me', protect, getMe);

export default authRouter;