import { Router } from 'express';
import authController from './auth.controller';
import { validateRequest } from '../../middleware/validateRequest';
import { loginSchema, refreshSchema, registerSchema } from './dto/auth.dto';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.post('/register', validateRequest(registerSchema), asyncHandler((req, res) => authController.register(req, res)));

router.post('/login', validateRequest(loginSchema), asyncHandler((req, res) => authController.login(req, res)));

router.post(
  '/refresh-token',
  validateRequest(refreshSchema),
  asyncHandler((req, res) => authController.refresh(req, res)),
);

export default router;

