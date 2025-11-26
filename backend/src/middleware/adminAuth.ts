import { Request, Response, NextFunction } from 'express';
import { ApiError } from './errorHandler';
import * as jwtUtils from '../utils/jwt';

export interface AdminRequest extends Request {
  admin?: {
    userId: string;
    email: string;
    role: 'admin';
  };
}

export const adminAuthMiddleware = (req: AdminRequest, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new ApiError(401, 'No authorization token provided');
    }

    const decoded = jwtUtils.verifyAccessToken(token) as any;

    if (decoded.role !== 'admin') {
      throw new ApiError(403, 'Admin access required');
    }

    req.admin = {
      userId: decoded.userId,
      email: decoded.email,
      role: 'admin',
    };

    next();
  } catch (error) {
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    res.status(401).json({ error: 'Invalid or expired token' });
  }
};
