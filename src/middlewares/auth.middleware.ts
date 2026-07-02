import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/db';
import { AppError } from '../utils/AppError';

export interface AuthUserPayload {
  id: number;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
    }
  }
}

export const authenticateJWT = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    let token: string | undefined;

    // Check Authorization header first
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
    // Fall back to refresh token from cookie (for refresh endpoint)
    else if (req.cookies?.refreshToken) {
      token = req.cookies.refreshToken;
    }

    if (!token) {
      return next(new AppError(401, 'Unauthorized'));
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new AppError(500, 'JWT secret is not configured'));
    }

    const decoded = jwt.verify(token, secret) as { userId: number; role: string };
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true }
    });

    if (!user) {
      return next(new AppError(401, 'Unauthorized'));
    }

    req.user = { id: user.id, email: user.email, role: user.role };
    return next();
  } catch (error) {
    return next(new AppError(401, 'Unauthorized'));
  }
};

export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, 'Forbidden'));
    }

    return next();
  };
};
