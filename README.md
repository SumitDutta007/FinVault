# FinVault — Finance Dashboard System

A full-stack finance dashboard with role-based access control, JWT authentication, Redis caching, and real-time analytics. Built as a backend engineering assessment project.

```
FinVault/
├── Backend/      → Express.js REST API
└── frontend/     → Next.js 16 Dashboard
```

---

## What It Does

FinVault is a multi-role finance management system where different users interact with financial data based on their permissions.

- **Admins** create and manage financial records and users
- **Analysts** view records and access trend analytics and charts
- **Viewers** see dashboard summaries and recent activity

---

## Tech Stack

### Backend
| Concern | Technology |
|---|---|
| Runtime | Node.js (ESM) |
| Framework | Express.js |
| Database | PostgreSQL via Supabase |
| Cache | Redis via Upstash |
| Auth | JWT — Access + Refresh Token |
| Validation | Zod |
| Logging | Winston + Morgan |
| Rate Limiting | express-rate-limit + rate-limit-redis |
| Security | Helmet, bcryptjs, CORS |

### Frontend
| Concern | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| State Management | Zustand |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Tables | TanStack Table v8 |
| HTTP Client | Axios (with silent token refresh) |

---

## Monorepo Structure

```
FinVault/
│
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js               # PostgreSQL pool
│   │   │   ├── env.js              # Zod-validated env — app won't boot with bad config
│   │   │   ├── logger.js           # Winston (dev: colored, prod: JSON)
│   │   │   ├── morgan.js           # HTTP logs piped through Winston
│   │   │   └── redis.js            # ioredis client
│   │   │
│   │   ├── middlewares/
│   │   │   ├── authenticate.js     # JWT verify + Redis session cache
│   │   │   ├── authorize.js        # Role hierarchy enforcement
│   │   │   ├── rateLimiter.js      # Auth (5/15min) + API (100/min) limiters
│   │   │   └── validate.js         # Zod middleware wrapper
│   │   │
│   │   ├── modules/
│   │   │   ├── auth/               # Register, Login, Refresh, Logout
│   │   │   ├── users/              # User CRUD + role/status management
│   │   │   ├── records/            # Financial records CRUD + filtering
│   │   │   └── dashboard/          # Summary, Trends, Categories, Recent
│   │   │
│   │   ├── utils/
│   │   │   ├── cache.js            # withCache / invalidateCache helpers
│   │   │   ├── errors.js           # AppError classes + global error handler
│   │   │   ├── jwt.js              # Sign / verify helpers
│   │   │   ├── paginate.js         # Shared pagination utility
│   │   │   └── response.js         # Standardized { success, data, meta }
│   │   │
│   │   └── app.js                  # Express app (middleware + routes)
│   │
│   ├── db/
│   │   └── migrations/
│   │       ├── 001_create_users.sql
│   │       ├── 002_create_records.sql
│   │       ├── 003_create_refresh_tokens.sql
│   │       ├── 004_triggers.sql
│   │       └── 005_seed.sql
│   │
│   ├── index.js                    # Server entry point + graceful shutdown
│   ├── .env.example
│   └── package.json
│
└── frontend/
    └── src/
        ├── app/
        │   ├── (auth)/
        │   │   ├── login/           # Login page
        │   │   └── register/        # Register page
        │   └── (dashboard)/
        │       └── dashboard/
        │           ├── page.tsx     # Overview — stat cards + charts
        │           ├── records/     # Records table + CRUD
        │           ├── analytics/   # Trends + category breakdown
        │           ├── users/       # User management (admin only)
        │           └── profile/     # Account settings
        │
        ├── components/
        │   ├── analytics/           # Trend, category, net balance charts
        │   ├── dashboard/           # Stat cards, recent activity
        │   ├── profile/             # Avatar, name, password, danger zone
        │   ├── records/             # Table, filter bar, create/edit/delete dialogs
        │   ├── shared/              # Layout, sidebar, navbar, guards, pagination
        │   └── users/               # Users table, role/status badges, dialogs
        │
        ├── hooks/                   # useAuth, useDashboard, useRecords, useUsers, useAnalytics
        ├── lib/                     # axios.ts, utils.ts, constants.ts, schemas/
        ├── services/                # auth, records, dashboard, users, profile services
        ├── store/                   # Zustand auth store
        ├── types/                   # TypeScript interfaces
        └── proxy.ts                 # Next.js route protection middleware
```

---

## Database Schema

### users
```
id            UUID          PRIMARY KEY DEFAULT gen_random_uuid()
name          VARCHAR(100)
email         VARCHAR(255)  UNIQUE
password_hash TEXT
role          ENUM          viewer | analyst | admin   DEFAULT viewer
status        ENUM          active | inactive          DEFAULT active
created_at    TIMESTAMPTZ
updated_at    TIMESTAMPTZ   (auto-updated via trigger)
deleted_at    TIMESTAMPTZ   (soft delete)
```

### financial_records
```
id          UUID            PRIMARY KEY
user_id     UUID            → users.id
amount      NUMERIC(15,2)   CHECK amount > 0
type        ENUM            income | expense
category    ENUM            salary | investment | freelance | food | rent |
                            utilities | transport | healthcare | education |
                            entertainment | other
date        DATE
notes       TEXT
created_by  UUID            → users.id
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ
deleted_at  TIMESTAMPTZ
```

### refresh_tokens
```
id          UUID        PRIMARY KEY
user_id     UUID        → users.id  ON DELETE CASCADE
token_hash  TEXT        UNIQUE  (SHA-256 — never raw token)
expires_at  TIMESTAMPTZ
revoked     BOOLEAN     DEFAULT false
created_at  TIMESTAMPTZ
```

---

## Prerequisites

- Node.js 18+
- [Supabase](https://supabase.com) project — free tier works
- [Upstash](https://upstash.com) Redis database — free tier works

---

## Setup

### Step 1 — Clone the repo

```bash
git clone https://github.com/your-username/finvault.git
cd finvault
```

### Step 2 — Backend Setup

```bash
cd Backend
npm install
cp .env.example .env
```

Fill in `.env`:

```env
# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Supabase — use Transaction Pooler URL (port 6543)
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres

# Upstash Redis
REDIS_URL=rediss://default:[password]@[host].upstash.io:6379

# Generate secrets:
# node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_ACCESS_SECRET=your_64_byte_hex_here
JWT_REFRESH_SECRET=your_different_64_byte_hex_here
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
BCRYPT_ROUNDS=12
```

### Step 3 — Run Migrations

Go to **Supabase Dashboard → SQL Editor** and run each file in order:

```
Backend/db/migrations/001_create_users.sql
Backend/db/migrations/002_create_records.sql
Backend/db/migrations/003_create_refresh_tokens.sql
Backend/db/migrations/004_triggers.sql
```

### Step 4 — Frontend Setup

```bash
cd ../frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Step 5 — Start Both Servers

Open two terminals:

```bash
# Terminal 1 — Backend
cd Backend
npm run dev
# ✅ Redis connected
# ✅ PostgreSQL connected
# 🚀 FinVault running on port 5000

# Terminal 2 — Frontend
cd frontend
npm run dev
# → http://localhost:3000
```

### Step 6 — Create Your Admin Account

1. Go to `http://localhost:3000/register`
2. Register with any email and password
3. Run in **Supabase SQL Editor**:

```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

4. Login — you now have full admin access

> New registrations always default to `viewer`. Only an existing admin can promote users via the Users Management page.

---

## Role-Based Access Control

| Feature | Viewer | Analyst | Admin |
|---|---|---|---|
| Dashboard summary (income, expense, balance) | ✅ | ✅ | ✅ |
| Recent activity | ✅ | ✅ | ✅ |
| View financial records | ✅ | ✅ | ✅ |
| Analytics — trends + category charts | ❌ | ✅ | ✅ |
| Create / edit / delete records | ❌ | ❌ | ✅ |
| Manage users (role, status) | ❌ | ❌ | ✅ |

Role hierarchy is enforced at the middleware level on every backend route — not in controllers.

---

## API Reference

### Base URL
```
http://localhost:5000/api
```

### Auth
```
POST  /auth/register
POST  /auth/login             → sets httpOnly refreshToken cookie
POST  /auth/refresh           → reads cookie, rotates token
POST  /auth/logout            → revokes refresh token
```

### Users
```
GET    /users                 Admin    ?role=&status=&page=&limit=
GET    /users/me              Any
PATCH  /users/me              Any      { name?, currentPassword?, newPassword? }
GET    /users/:id             Admin
PATCH  /users/:id             Admin    { role?, status? }
DELETE /users/:id             Admin    (soft delete)
```

### Financial Records
```
GET    /records               Viewer+  ?type=&category=&startDate=&endDate=
                                       &minAmount=&maxAmount=&sortBy=&sortOrder=
                                       &page=&limit=
GET    /records/:id           Viewer+
POST   /records               Admin    { amount, type, category, date, notes? }
PATCH  /records/:id           Admin    (partial update)
DELETE /records/:id           Admin    (soft delete)
```

### Dashboard
```
GET   /dashboard/summary      Viewer+   ?startDate=&endDate=
GET   /dashboard/recent       Viewer+   ?limit=
GET   /dashboard/trends       Analyst+  ?period=monthly|weekly&year=
GET   /dashboard/categories   Analyst+  ?type=income|expense&startDate=&endDate=
```

### Response Shape
```json
// Success
{ "success": true, "data": {}, "meta": { "page": 1, "limit": 20, "total": 45, "totalPages": 3 } }

// Error
{ "success": false, "message": "Validation failed", "errors": { "amount": ["Must be positive"] } }
```

### Status Codes
| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 401 | Unauthorized — missing or expired token |
| 403 | Forbidden — insufficient role |
| 404 | Not Found |
| 409 | Conflict — duplicate email etc. |
| 422 | Validation Failed |
| 429 | Rate Limited |
| 500 | Internal Server Error |

---

## Authentication Flow

```
Register  →  role always set to 'viewer'

Login     →  accessToken (15min)  returned in response body
             refreshToken (7 days) set as httpOnly cookie

Requests  →  Authorization: Bearer <accessToken>

Expired   →  Axios interceptor silently calls POST /auth/refresh
             New accessToken returned, original request retried
             If refresh fails → clearAuth() + redirect to /login
```

---

## Redis Caching

| Key Pattern | TTL | Invalidated When |
|---|---|---|
| `session:{userId}` | 5 min | User updated or deleted |
| `user:{userId}` | 15 min | User updated or deleted |
| `dashboard:summary:{userId}:*` | 5 min | Any record mutation |
| `dashboard:trends:{userId}:*` | 10 min | Any record mutation |
| `rl:auth:{ip}` | 15 min | Rolling window (rate limit) |
| `rl:api:{ip}` | 1 min | Rolling window (rate limit) |

Cache failures never break requests — all cache calls are wrapped in try/catch and fall through to the database.

---

## Security

- Access tokens in Zustand memory — not localStorage, not cookies (XSS-safe)
- Refresh tokens stored as SHA-256 hashes in DB — raw token never persisted
- httpOnly cookie for refresh token — inaccessible to JavaScript
- Refresh token rotation on every use — old token revoked immediately
- Timing-safe login — bcrypt always runs even for non-existent users
- Rate limiting on auth endpoints — 5 attempts per 15 minutes per IP
- General API rate limiting — 100 requests per minute per IP
- Helmet.js security headers on all responses
- CORS restricted to `FRONTEND_URL` only
- Zod validation on all inputs — both frontend and backend independently
- Partial indexes on soft-deleted rows — deleted records excluded from all queries at DB level

---

## Key Design Decisions

**Raw `pg` over an ORM**
Dashboard aggregations use PostgreSQL-specific features (FILTER, DATE_TRUNC, window functions). Raw SQL gives full control and better performance than fighting ORM abstractions for analytics queries.

**NUMERIC(15,2) for amounts**
FLOAT has binary rounding errors. Financial data requires exact decimal arithmetic. NUMERIC is the correct type for money in PostgreSQL.

**Soft deletes everywhere**
Financial records must never be permanently destroyed for audit trail purposes. Partial indexes (`WHERE deleted_at IS NULL`) keep query performance identical to hard deletes.

**Refresh token hashing**
If the database is compromised, hashed tokens cannot be replayed. The raw token only ever exists in memory and the httpOnly cookie.

**Role hierarchy over permission lists**
`viewer < analyst < admin` is a clean linear hierarchy. A simple integer comparison at middleware level is more maintainable than a permission matrix for this use case.

**Zustand over Redux**
Auth state is simple and global. Zustand has zero boilerplate and works natively with Next.js App Router without providers or wrapping.

---

## Assumptions & Tradeoffs

- Categories are a fixed PostgreSQL enum — adding new categories requires a migration (chosen for data integrity over flexibility)
- No email verification — out of scope; would use Resend or SendGrid in production
- First admin is bootstrapped via SQL promotion — in production this would be a seeded superadmin with forced password change
- Trends query is global (not per-user scoped) — appropriate for a shared organization finance dashboard
- No file attachments — receipt/document support would require Supabase Storage or S3

---

## Scripts

### Backend
```bash
npm run dev     # nodemon — auto-restart on file changes
npm start       # production start
```

### Frontend
```bash
npm run dev     # Next.js dev server (Turbopack)
npm run build   # Production build
npm start       # Production server
npm run lint    # ESLint
```

---

## Deployment

| Service | Recommended Platform |
|---|---|
| Backend | Railway / Render / Fly.io |
| Frontend | Vercel |
| Database | Supabase (managed PostgreSQL) |
| Redis | Upstash (managed Redis) |

Set all environment variables in your deployment platform matching `.env.example`.
For Vercel, set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
For the backend, update `FRONTEND_URL` to your deployed Vercel URL.