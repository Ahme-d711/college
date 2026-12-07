-- CollegeCare — PostgreSQL schema (authentication & access-control subset)
-- Based on Documentation/04_Database_Design (tables 7.1–7.6, 7.18).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS roles (
  id          INTEGER PRIMARY KEY,
  name        VARCHAR(30) NOT NULL UNIQUE
              CHECK (name IN ('STUDENT', 'DEPARTMENT_STAFF', 'ADMIN'))
);

CREATE TABLE IF NOT EXISTS permissions (
  id            INTEGER PRIMARY KEY,
  code          VARCHAR(60) NOT NULL UNIQUE CHECK (code = UPPER(code)),
  description   VARCHAR(200),
  is_dedicated  BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id        INTEGER NOT NULL REFERENCES roles(id),
  permission_id  INTEGER NOT NULL REFERENCES permissions(id),
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS departments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en     VARCHAR(100) NOT NULL UNIQUE,
  name_ar     VARCHAR(100) NOT NULL UNIQUE,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  login_id              VARCHAR(30) NOT NULL UNIQUE,
  full_name             VARCHAR(120) NOT NULL,
  password_hash         VARCHAR(255) NOT NULL,
  role_id               INTEGER NOT NULL REFERENCES roles(id),
  department_id         UUID REFERENCES departments(id),
  status                VARCHAR(10) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
  preferred_language    CHAR(2) NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('ar', 'en')),
  failed_login_count    INTEGER NOT NULL DEFAULT 0,
  locked_until          TIMESTAMPTZ,
  must_change_password  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at         TIMESTAMPTZ,
  -- FR-66: department required iff the user is Department Staff (role 2)
  CONSTRAINT users_department_rule CHECK ((role_id = 2) = (department_id IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS user_permissions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id),
  permission_id  INTEGER NOT NULL REFERENCES permissions(id),
  granted_by     UUID NOT NULL REFERENCES users(id),
  granted_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at     TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS user_permissions_one_active
  ON user_permissions (user_id, permission_id) WHERE revoked_at IS NULL;

CREATE TABLE IF NOT EXISTS audit_logs (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type     VARCHAR(40) NOT NULL,
  actor_user_id  UUID REFERENCES users(id),
  complaint_id   UUID,
  outcome        VARCHAR(10) NOT NULL CHECK (outcome IN ('SUCCESS', 'FAILURE', 'DENIED')),
  justification  VARCHAR(500),
  ip_address     VARCHAR(45),
  details        JSONB,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS audit_logs_created_at ON audit_logs (created_at DESC);

-- Append-only audit trail (NFR): block UPDATE / DELETE
CREATE OR REPLACE FUNCTION audit_logs_immutable() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_logs_no_change ON audit_logs;
CREATE TRIGGER audit_logs_no_change BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION audit_logs_immutable();

-- Reference data
INSERT INTO roles (id, name) VALUES
  (1, 'STUDENT'), (2, 'DEPARTMENT_STAFF'), (3, 'ADMIN')
ON CONFLICT DO NOTHING;

INSERT INTO permissions (id, code, description, is_dedicated) VALUES
  (1, 'VIEW_ANONYMOUS_IDENTITY', 'Reveal the submitter of an anonymous complaint', TRUE),
  (2, 'MANAGE_PERMISSIONS',      'Grant or revoke dedicated permissions',          TRUE)
ON CONFLICT DO NOTHING;
