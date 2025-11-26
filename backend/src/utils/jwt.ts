import jwt, { SignOptions } from 'jsonwebtoken';
import type { StringValue } from 'ms';
import { env } from '../config/env';

type JwtPayload = Record<string, unknown>;

export const signAccessToken = (payload: JwtPayload): string => {
  const ttl = env.JWT_ACCESS_TTL as unknown as StringValue;
  const options: SignOptions = { expiresIn: ttl };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
};

export const signRefreshToken = (payload: JwtPayload): string => {
  const ttl = env.JWT_REFRESH_TTL as unknown as StringValue;
  const options: SignOptions = { expiresIn: ttl };
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, options);
};

export const verifyAccessToken = <T extends JwtPayload = JwtPayload>(token: string): T => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as T;
};

export const verifyRefreshToken = <T extends JwtPayload = JwtPayload>(token: string): T => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as T;
};

