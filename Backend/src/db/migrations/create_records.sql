-- db/migrations/002_create_records.sql

CREATE TYPE record_type     AS ENUM ('income', 'expense');
CREATE TYPE record_category AS ENUM (
  'salary', 'investment', 'freelance',   -- income categories
  'food', 'rent', 'utilities',           -- expense categories
  'transport', 'healthcare', 'education',
  'entertainment', 'other'
);

CREATE TABLE financial_records (
  id          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID            NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  amount      NUMERIC(15, 2)  NOT NULL CHECK (amount > 0),
  type        record_type     NOT NULL,
  category    record_category NOT NULL,
  date        DATE            NOT NULL,
  notes       TEXT,
  created_by  UUID            NOT NULL REFERENCES users(id),
  created_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  deleted_at  TIMESTAMPTZ     -- soft delete
);

-- Core filter: date range queries (most dashboard queries hit this)
CREATE INDEX idx_records_date
  ON financial_records (date DESC)
  WHERE deleted_at IS NULL;

-- Filter by type (income vs expense)
CREATE INDEX idx_records_type
  ON financial_records (type)
  WHERE deleted_at IS NULL;

-- Filter by category
CREATE INDEX idx_records_category
  ON financial_records (category)
  WHERE deleted_at IS NULL;

-- Composite: user + date — for per-user record listing (most common query)
CREATE INDEX idx_records_user_date
  ON financial_records (user_id, date DESC)
  WHERE deleted_at IS NULL;

-- Composite: type + date — for trend aggregations (income/expense over time)
CREATE INDEX idx_records_type_date
  ON financial_records (type, date DESC)
  WHERE deleted_at IS NULL;

-- Composite: category + type — for category-wise breakdown queries
CREATE INDEX idx_records_category_type
  ON financial_records (category, type)
  WHERE deleted_at IS NULL;