-- db/migrations/005_seed.sql

INSERT INTO users (id, name, email, password_hash, role, status)
VALUES (
  gen_random_uuid(),
  'System Admin',
  'admin@finvault.dev',
  -- bcrypt hash of 'Admin@1234' — change before any real deployment
  '$2b$12$placeholder_hash_here',
  'admin',
  'active'
);
```

---

## Schema Relationship Map
```
users
  │
  ├──< financial_records (user_id → users.id)   [one user → many records]
  │
  └──< refresh_tokens    (user_id → users.id)   [one user → many tokens]