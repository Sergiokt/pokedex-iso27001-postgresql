import jwt from 'jsonwebtoken';
import { Response } from 'express';
import { env } from '../config/env';

export interface TokenPayload {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin' | 'auditor';
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: '1h',
    algorithm: 'HS256',
  });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
}

export const COOKIE_NAME = 'pokedex_auth_token';

export function setAuthCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true, // Inaccesible desde JavaScript del navegador (Protección contra XSS - ISO 27001 A.8.28)
    secure: env.NODE_ENV === 'production', // Requiere HTTPS en producción
    sameSite: 'lax', // Protección contra CSRF
    maxAge: 60 * 60 * 1000, // 1 hora de expiración de sesión
    path: '/',
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}
