-- db/migrations/001_create_users.sql

CREATE TYPE user_role AS ENUM ('viewer', 'analyst', 'admin');
CREATE TYPE user_status AS ENUM ('active', 'inactive');

CREATE TABLE users (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password_hash TEXT          NOT NULL,
  role          user_role     NOT NULL DEFAULT 'viewer',
  status        user_status   NOT NULL DEFAULT 'active',
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ   -- soft delete
);

-- Fast lookup by email during login
CREATE INDEX idx_users_email        ON users (email)  WHERE deleted_at IS NULL;

-- Admin filtering users by role/status
CREATE INDEX idx_users_role_status  ON users (role, status) WHERE deleted_at IS NULL;