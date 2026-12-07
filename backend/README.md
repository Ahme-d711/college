# CollegeCare — Backend (API v1)

Node.js + Express + TypeScript REST API on PostgreSQL.
Current scope: **authentication module** (login per portal, JWT, lockout, change password, audit log).
Not yet connected to `frontend-demo/`, which still runs on its in-browser mock API.

## Run

```bash
cp .env.example .env
docker compose up -d          # PostgreSQL 16 on :5432 (schema applied on first start)
npm install
npm run db:migrate            # applies database/schema.sql (safe to re-run)
npm run db:seed               # demo users
npm run dev                   # http://localhost:4000/api/v1
```

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET  | `/api/v1/health` | – | API + database status |
| POST | `/api/v1/auth/login` | – | `{ loginId, password, portal }` → `{ token, user }` |
| GET  | `/api/v1/auth/me` | Bearer | Current user with role and permissions |
| POST | `/api/v1/auth/change-password` | Bearer | `{ currentPassword, newPassword }` (SUP-01) |
| POST | `/api/v1/auth/logout` | Bearer | Records the logout in the audit log |

`portal` is one of `STUDENT`, `DEPARTMENT_STAFF`, `ADMIN`.

Rules implemented: bcrypt password hashes, 5 failed attempts lock the account for 15 minutes,
same error for unknown user / wrong password / wrong portal, inactive accounts refused,
password policy (8+ chars, upper, lower, digit, symbol), every login attempt written to
the append-only `audit_logs` table.

## Demo accounts (password `Demo@123`)

| Login ID | Role |
|---|---|
| `20231045` | Student |
| `STF-1001` | Department Staff (Maintenance) |
| `ADM-0001` | Admin (VIEW_ANONYMOUS_IDENTITY, MANAGE_PERMISSIONS) |
| `ADM-0002` | Admin (no dedicated permissions) |

## Structure

```
database/schema.sql        roles, permissions, role_permissions, departments, users,
                           user_permissions, audit_logs (append-only trigger)
src/config/env.ts          validated environment
src/db/                    pg pool, migrate, seed
src/middleware/            JWT auth + role guard, error handler (401/403/422/…)
src/modules/auth/          schemas (zod), service, routes
```
