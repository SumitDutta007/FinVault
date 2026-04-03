# FinVault — Finance Dashboard Backend

A full-stack finance dashboard system with role-based access control, built as a backend engineering assessment project.

---

## Tech Stack

### Backend
| Layer | Technology |
|---|---|
| Runtime | Node.js (ESM) |
| Framework | Express.js |
| Database | PostgreSQL (Supabase) |
| Cache | Redis (Upstash) |
| Auth | JWT (Access + Refresh Token) |
| Validation | Zod |
| Logging | Winston + Morgan |
| Password Hashing | bcryptjs |
| Rate Limiting | express-rate-limit + rate-limit-redis |

### Frontend
| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| State | Zustand |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Tables | TanStack Table v8 |
| HTTP Client | Axios |

---

## Project Structure

```
FinVault/
├── Backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js               # PostgreSQL pool
│   │   │   ├── env.js              # Zod-validated env vars
│   │   │   ├── logger.js           # Winston logger
│   │   │   ├── morgan.js           # HTTP request logger
│   │   │   └── redis.js            # Redis client
│   │   ├── middlewares/
│   │   │   ├── authenticate.js     # JWT verification + Redis session cache
│   │   │   ├── authorize.js        # Role-based access control
│   │   │   ├── rateLimiter.js      # Redis-backed rate limiting
│   │   │   └── validate.js         # Zod schema validation
│   │   ├── modules/
│   │   │   ├── auth/               # Register, Login, Refresh, Logout
│   │   │   ├── users/              # User management (admin)
│   │   │   ├── records/            # Financial records CRUD
│   │   │   └── dashboard/          # Summary, Trends, Categories, Recent
│   │   ├── utils/
│   │   │   ├── cache.js            # withCache / invalidateCache helpers
│   │   │   ├── errors.js           # Custom error classes + global handler
│   │   │   ├── jwt.js              # Sign / verify token helpers
│   │   │   ├── paginate.js         # Shared pagination utility
│   │   │   └── response.js         # Standardized API response helper
│   │   └── app.js                  # Express app setup
│   ├── db/
│   │   └── migrations/             # SQL migration files
│   ├── index.js                    # Entry point
│   └── .env.example
│
└── frontend/
    └── src/
        ├── app/
        │   ├── (auth)/             # Login, Register pages
        │   └── (dashboard)/        # Protected dashboard pages
        ├── components/
        │   ├── analytics/          # Analytics charts
        │   ├── dashboard/          # Dashboard charts + activity
        │   ├── profile/            # Profile page cards
        │   ├── records/            # Records table + dialogs
        │   ├── shared/             # Reusable components
        │   └── users/              # Users table + dialogs
        ├── hooks/                  # Custom React hooks
        ├── lib/                    # Axios, utils, constants, schemas
        ├── services/               # API service layer
        ├── store/                  # Zustand auth store
        └── types/                  # TypeScript interfaces
```

---

## Database Schema

### Tables

**users**
```sql
id            UUID          PRIMARY KEY
name          VARCHAR(100)
email         VARCHAR(255)  UNIQUE
password_hash TEXT
role          ENUM          (viewer, analyst, admin)
status        ENUM          (active, inactive)
created_at    TIMESTAMPTZ
updated_at    TIMESTAMPTZ
deleted_at    TIMESTAMPTZ   -- soft delete
```

**financial_records**
```sql
id          UUID            PRIMARY KEY
user_id     UUID            REFERENCES users(id)
amount      NUMERIC(15,2)   CHECK (amount > 0)
type        ENUM            (income, expense)
category    ENUM            (salary, investment, freelance, food, rent, ...)
date        DATE
notes       TEXT
created_by  UUID            REFERENCES users(id)
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ
deleted_at  TIMESTAMPTZ     -- soft delete
```

**refresh_tokens**
```sql
id          UUID        PRIMARY KEY
user_id     UUID        REFERENCES users(id)
token_hash  TEXT        UNIQUE  -- SHA-256 hash, never raw token
expires_at  TIMESTAMPTZ
revoked     BOOLEAN
created_at  TIMESTAMPTZ
```

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- A [Supabase](https://supabase.com) project (free tier works)
- An [Upstash](https://upstash.com) Redis database (free tier works)

---

### Backend Setup

**1. Clone and install**
```bash
cd Backend
npm install
```

**2. Configure environment**
```bash
cp .env.example .env
```

Fill in your `.env`:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Supabase — use Transaction Pooler URL
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres

# Upstash Redis
REDIS_URL=rediss://default:[password]@[host].upstash.io:6379

# Generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_ACCESS_SECRET=your_64_byte_hex
JWT_REFRESH_SECRET=your_different_64_byte_hex
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
BCRYPT_ROUNDS=12
```

**3. Run database migrations**

Go to Supabase Dashboard → SQL Editor and run each file in order:
```
db/migrations/001_create_users.sql
db/migrations/002_create_records.sql
db/migrations/003_create_refresh_tokens.sql
db/migrations/004_triggers.sql
```

**4. Create your first admin**

Register via the frontend (step below), then run in Supabase SQL Editor:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your@email.com';
```

**5. Start the backend**
```bash
npm run dev
# → 🚀 FinVault running on port 5000
```

---

### Frontend Setup

**1. Install dependencies**
```bash
cd frontend
npm install
```

**2. Configure environment**
```env
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

**3. Start the frontend**
```bash
npm run dev
# → http://localhost:3000
```

---

## Role-Based Access Control

| Action | Viewer | Analyst | Admin |
|---|---|---|---|
| View dashboard summary | ✅ | ✅ | ✅ |
| View recent activity | ✅ | ✅ | ✅ |
| View financial records | ✅ | ✅ | ✅ |
| Access analytics + trends | ❌ | ✅ | ✅ |
| Create / edit / delete records | ❌ | ❌ | ✅ |
| Manage users (role, status) | ❌ | ❌ | ✅ |

Roles are granted by an admin — new registrations always default to `viewer`.

---

## API Reference

### Auth
```
POST   /api/auth/register     Public
POST   /api/auth/login        Public
POST   /api/auth/refresh      Public (uses httpOnly cookie)
POST   /api/auth/logout       Public
```

### Users
```
GET    /api/users             Admin only
GET    /api/users/me          Any authenticated user
PATCH  /api/users/me          Any authenticated user
GET    /api/users/:id         Admin only
PATCH  /api/users/:id         Admin only
DELETE /api/users/:id         Admin only
```

### Financial Records
```
GET    /api/records           Viewer+  (supports filters + pagination)
GET    /api/records/:id       Viewer+
POST   /api/records           Admin only
PATCH  /api/records/:id       Admin only
DELETE /api/records/:id       Admin only  (soft delete)
```

### Dashboard
```
GET    /api/dashboard/summary     Viewer+
GET    /api/dashboard/recent      Viewer+
GET    /api/dashboard/trends      Analyst+
GET    /api/dashboard/categories  Analyst+
```

### Query Parameters — Records
```
?type=income|expense
&category=salary|food|rent|...
&startDate=YYYY-MM-DD
&endDate=YYYY-MM-DD
&minAmount=100
&maxAmount=5000
&sortBy=date|amount|created_at
&sortOrder=asc|desc
&page=1
&limit=20
```

---

## Key Design Decisions

**Why raw `pg` instead of an ORM?**
Dashboard aggregation queries (FILTER, DATE_TRUNC, window functions) are cleaner and more optimized in raw SQL. ORMs add abstraction overhead with no benefit for analytics-heavy queries.

**Why NUMERIC(15,2) for amounts?**
FLOAT has rounding errors. Financial data must be exact. NUMERIC is the correct PostgreSQL type for money.

**Why soft deletes?**
Financial records should never be permanently destroyed. `deleted_at IS NULL` partial indexes keep query performance identical to hard deletes.

**Why store refresh token hash instead of raw?**
If the database is compromised, raw tokens can be replayed. SHA-256 hashed tokens are useless without the original.

**Why Redis for session caching?**
Every authenticated request would otherwise hit PostgreSQL. Caching `session:{userId}` for 5 minutes eliminates the DB round trip on every API call.

**Why Zustand over Redux?**
The auth state is simple and global. Zustand has zero boilerplate compared to Redux and works perfectly with Next.js App Router.

**Why access token in memory, refresh token in httpOnly cookie?**
Access tokens in localStorage are vulnerable to XSS. Memory storage (Zustand) is safer. The httpOnly cookie for refresh tokens is inaccessible to JavaScript entirely.

---

## Redis Caching Strategy

| Cache Key | TTL | Invalidated On |
|---|---|---|
| `session:{userId}` | 5 min | User update / delete |
| `user:{userId}` | 15 min | User update / delete |
| `dashboard:summary:{userId}:*` | 5 min | Any record mutation |
| `dashboard:trends:{userId}:*` | 10 min | Any record mutation |

---

## Security Features

- JWT access tokens (15 min) + refresh token rotation (7 days)
- Refresh tokens stored as SHA-256 hashes in database
- httpOnly cookies for refresh tokens (XSS-safe)
- Timing-safe login (bcrypt runs even for non-existent users)
- Redis-backed rate limiting on auth endpoints (5 req / 15 min)
- General API rate limiting (100 req / min)
- Helmet.js security headers
- CORS restricted to frontend URL
- Zod validation on all inputs (frontend + backend)
- Role hierarchy enforced at middleware level, not controller level
- Soft deletes — no data is ever permanently destroyed

---

## Assumptions & Tradeoffs

- **Categories are fixed** — defined as a PostgreSQL enum. Adding a new category requires a migration. This was chosen for data integrity over flexibility.
- **No email verification** — out of scope for this assessment. Would use SendGrid or Resend in production.
- **Single admin bootstrap** — the first admin is created by registering normally and promoting via SQL. In production, this would be a seeded superadmin with a forced password change on first login.
- **No file uploads** — financial records are text-only. Receipt/attachment support would require S3 or Supabase Storage.
- **Global trends query** — the trends endpoint returns data across all users, not scoped to a single user. This is appropriate for an admin finance dashboard.

---

## Development Credentials

> Only shown in `NODE_ENV=development`

After registering and promoting your account to admin:
```
Email:    your@email.com
Password: YourPassword@123
```

New registrations always default to `viewer`. Login as admin and go to `/dashboard/users` to promote other users.

---