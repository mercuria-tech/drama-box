import type { Request, Response } from 'express';
import authService from './auth.service';

export class AuthController {
  async register(req: Request, res: Response) {
    const result = await authService.register(req.body);
    return res.status(201).json(result);
  }

  async login(req: Request, res: Response) {
    const result = await authService.login(req.body);
    return res.status(200).json(result);
  }

  async refresh(req: Request, res: Response) {
    const tokens = await authService.refresh(req.body);
    return res.status(200).json(tokens);
  }
}

const authController = new AuthController();

export default authController;

