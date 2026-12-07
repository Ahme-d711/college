import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { query } from "../../db/pool.js";
import type { Role } from "../../middleware/auth.js";
import { audit } from "../../utils/audit.js";
import { HttpError } from "../../utils/errors.js";

const MAX_FAILED_ATTEMPTS = 5; // FR-03
const LOCK_MINUTES = 15;

interface UserRow {
  id: string;
  login_id: string;
  full_name: string;
  password_hash: string;
  role: Role;
  department_id: string | null;
  status: "ACTIVE" | "INACTIVE";
  preferred_language: "ar" | "en";
  failed_login_count: number;
  locked_until: Date | null;
  must_change_password: boolean;
  last_login_at: Date | null;
}

const USER_SELECT = `
  SELECT u.*, r.name AS role,
    COALESCE(ARRAY(
      SELECT p.code FROM user_permissions up JOIN permissions p ON p.id = up.permission_id
      WHERE up.user_id = u.id AND up.revoked_at IS NULL
    ), '{}') AS permissions
  FROM users u JOIN roles r ON r.id = u.role_id`;

export function publicUser(u: UserRow & { permissions?: string[] }) {
  return {
    id: u.id,
    loginId: u.login_id,
    fullName: u.full_name,
    role: u.role,
    departmentId: u.department_id,
    preferredLanguage: u.preferred_language,
    mustChangePassword: u.must_change_password,
    permissions: u.permissions ?? [],
    lastLoginAt: u.last_login_at,
  };
}

// Same message for unknown user / wrong password / wrong portal (no account enumeration)
const invalid = () => new HttpError(401, "INVALID_CREDENTIALS", "Invalid login ID or password");

export async function login(input: { loginId: string; password: string; portal: Role }, ip?: string) {
  const { rows } = await query<UserRow>(`${USER_SELECT} WHERE u.login_id = $1`, [input.loginId]);
  const user = rows[0];

  if (!user) {
    await audit({ eventType: "LOGIN_FAILURE", actorUserId: null, outcome: "FAILURE", ip, details: { loginId: input.loginId } });
    throw invalid();
  }
  if (user.locked_until && user.locked_until > new Date()) {
    throw new HttpError(423, "ACCOUNT_LOCKED", `Account locked until ${user.locked_until.toISOString()}`);
  }

  const ok = (await bcrypt.compare(input.password, user.password_hash)) && user.role === input.portal;
  if (!ok) {
    const failed = user.failed_login_count + 1;
    const lock = failed >= MAX_FAILED_ATTEMPTS;
    await query(
      `UPDATE users SET failed_login_count = $2, locked_until = $3 WHERE id = $1`,
      [user.id, lock ? 0 : failed, lock ? new Date(Date.now() + LOCK_MINUTES * 60_000) : null]
    );
    await audit({ eventType: "LOGIN_FAILURE", actorUserId: user.id, outcome: "FAILURE", ip, details: { attempts: failed, locked: lock } });
    throw invalid();
  }
  if (user.status !== "ACTIVE") {
    throw new HttpError(403, "ACCOUNT_INACTIVE", "This account is deactivated");
  }

  await query(`UPDATE users SET failed_login_count = 0, locked_until = NULL, last_login_at = NOW() WHERE id = $1`, [user.id]);
  await audit({ eventType: "LOGIN_SUCCESS", actorUserId: user.id, outcome: "SUCCESS", ip });

  const token = jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
  return { token, user: publicUser(user) };
}

export async function getMe(userId: string) {
  const { rows } = await query<UserRow & { permissions: string[] }>(`${USER_SELECT} WHERE u.id = $1`, [userId]);
  if (!rows[0] || rows[0].status !== "ACTIVE") throw new HttpError(401, "UNAUTHENTICATED", "User no longer active");
  return publicUser(rows[0]);
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string, ip?: string) {
  const { rows } = await query<UserRow>(`SELECT * FROM users WHERE id = $1`, [userId]);
  if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
    throw new HttpError(422, "VALIDATION_ERROR", "Invalid input", { currentPassword: "Current password is incorrect" });
  }
  const hash = await bcrypt.hash(newPassword, 12);
  await query(`UPDATE users SET password_hash = $2, must_change_password = FALSE WHERE id = $1`, [userId, hash]);
  await audit({ eventType: "PASSWORD_CHANGED", actorUserId: userId, outcome: "SUCCESS", ip });
}
