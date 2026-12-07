import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAuth } from "../../middleware/auth.js";
import { audit } from "../../utils/audit.js";
import { changePasswordSchema, loginSchema } from "./auth.schemas.js";
import * as auth from "./auth.service.js";

export const authRouter = Router();

const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 50, standardHeaders: "draft-8", legacyHeaders: false });

/** POST /api/v1/auth/login */
authRouter.post("/login", loginLimiter, async (req, res) => {
  const body = loginSchema.parse(req.body);
  res.json(await auth.login(body, req.ip));
});

/** GET /api/v1/auth/me */
authRouter.get("/me", requireAuth, async (req, res) => {
  res.json({ user: await auth.getMe(req.user!.id) });
});

/** POST /api/v1/auth/change-password (SUP-01) */
authRouter.post("/change-password", requireAuth, async (req, res) => {
  const body = changePasswordSchema.parse(req.body);
  await auth.changePassword(req.user!.id, body.currentPassword, body.newPassword, req.ip);
  res.status(204).end();
});

/** POST /api/v1/auth/logout — JWT is stateless; the client discards the token. */
authRouter.post("/logout", requireAuth, async (req, res) => {
  await audit({ eventType: "LOGOUT", actorUserId: req.user!.id, outcome: "SUCCESS", ip: req.ip });
  res.status(204).end();
});
