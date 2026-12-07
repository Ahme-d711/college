import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/errors.js";

export type Role = "STUDENT" | "DEPARTMENT_STAFF" | "ADMIN";
export interface AuthUser {
  id: string;
  role: Role;
}

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthUser;
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return next(new HttpError(401, "UNAUTHENTICATED", "Missing bearer token"));
  try {
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as jwt.JwtPayload & { role: Role };
    req.user = { id: payload.sub!, role: payload.role };
    next();
  } catch {
    next(new HttpError(401, "INVALID_TOKEN", "Token is invalid or expired"));
  }
}

export const requireRole =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, "FORBIDDEN", "Insufficient role"));
    next();
  };
