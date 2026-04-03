# FinVault — Finance Dashboard Backend

A production-ready REST API backend for a role-based finance dashboard system.
Built with Node.js, Express, PostgreSQL (Supabase), and Redis (Upstash).

---

## Tech Stack

| Layer          | Technology                        |
|----------------|-----------------------------------|
| Runtime        | Node.js (ESM)                     |
| Framework      | Express v4                        |
| Database       | PostgreSQL via Supabase            |
| Cache          | Redis via Upstash                 |
| Auth           | JWT (access + refresh token)      |
| Validation     | Zod                               |
| Logging        | Winston + Morgan                  |
| Security       | Helmet, CORS, express-rate-limit  |

---

## Project Structure
```
finance-backend/
│
├── src/
│   ├── config/
│   │   ├── db.js               # PostgreSQL pool
│   │   ├── redis.js            # Redis client
│   │   ├── env.js              # Zod-validated env vars
│   │   ├── logger.js           # Winston logger
│   │   └── morgan.js           # HTTP request logger
│   │
│   ├── middlewares/
│   │   ├── authenticate.js     # JWT verification + Redis session cache
│   │   ├── authorize.js        # Role-based access control
│   │   ├── validate.js         # Zod request validation
│   │   └── rateLimiter.js      # Redis-backed rate limiting
│   │
│   ├── modules/
│   │   ├── auth/               # Register, login, refresh, logout
│   │   ├── users/              # User management + own profile
│   │   ├── records/            # Financial records CRUD
│   │   └── dashboard/          # Summary, trends, categories, recent
│   │
│   ├── utils/
│   │   ├── response.js         # Standardized API response helpers
│   │   ├── errors.js           # Custom error classes + global handler
│   │   ├── jwt.js              # Token sign/verify helpers
│   │   ├── paginate.js         # Shared pagination utility
│   │   └── cache.js            # withCache / invalidateCache helpers
│   │
│   └── app.js                  # Express app setup
│
├── index.js                    # Entry point
├── .env.example
├── package.json
└── README.md
```

---

## Local Setup

### Prerequisites

- Node.js v18+
- A [Supabase](https://supabase.com) project (free tier works)
- An [Upstash](https://upstash.com) Redis database (free tier works)

### 1. Clone and install
```bash
git clone https://github.com/your-username/finvault-backend.git
cd finvault-backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```

Fill in your `.env`:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres

REDIS_URL=rediss://default:[password]@[host].upstash.io:6379

JWT_ACCESS_SECRET=     # generate below
JWT_REFRESH_SECRET=    # generate below
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

BCRYPT_ROUNDS=12
```

Generate JWT secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Run it twice — one value per secret.

### 3. Start the server
```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Server starts at `http://localhost:5000`

Confirm it's running:
```bash
curl http://localhost:5000/health
# { "status": "ok", "ts": "..." }
```

---

## Authentication Flow

FinVault uses a dual-token auth strategy:
```
┌─────────┐     POST /api/auth/login      ┌─────────────┐
│  Client │ ─────────────────────────────▶│   Server    │
│         │◀─────────────────────────────  │             │
│         │  accessToken (body, 15min)     │  Signs both │
│         │  refreshToken (httpOnly cookie)│    tokens   │
└─────────┘                               └─────────────┘

Every protected request:
Authorization: Bearer <accessToken>

When accessToken expires:
POST /api/auth/refresh  →  new accessToken + rotated refreshToken
```

- **Access token** — short-lived (15 min), sent in `Authorization` header
- **Refresh token** — long-lived (7 days), stored in `httpOnly` cookie, hash stored in DB
- **Token rotation** — every refresh issues a new refresh token and revokes the old one
- **Session cache** — authenticated user data cached in Redis for 5 min per request

---

## Role System

| Role    | Permissions                                      |
|---------|--------------------------------------------------|
| viewer  | Read records, view basic dashboard summary       |
| analyst | Everything viewer can + trends + category stats  |
| admin   | Full access — create, update, delete records and users |

Roles are hierarchical — `admin > analyst > viewer`.
A route requiring `analyst` also allows `admin`.

---

## API Reference

### Base URL
```
http://localhost:5000/api
```

### Response Format

All responses follow this shape:
```json
// Success
{
  "success": true,
  "data": {},
  "meta": {}      // present on paginated responses
}

// Error
{
  "success": false,
  "message": "Human-readable error",
  "errors": {}    // present on validation failures
}
```

---

### Auth — `/api/auth`

#### POST `/api/auth/register`
Register a new user.

**Rate limit:** 5 requests / 15 min per IP
```json
// Request body
{
  "name": "Aryan Shah",
  "email": "aryan@finvault.dev",
  "password": "Secure@123",
  "role": "analyst"           // optional, default: "viewer"
}

// 201 Created
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "Aryan Shah",
      "email": "aryan@finvault.dev",
      "role": "analyst",
      "status": "active",
      "created_at": "2025-01-01T00:00:00Z"
    }
  }
}
```

---

#### POST `/api/auth/login`
Login and receive tokens.

**Rate limit:** 5 requests / 15 min per IP (failed attempts only)
```json
// Request body
{
  "email": "aryan@finvault.dev",
  "password": "Secure@123"
}

// 200 OK
{
  "success": true,
  "data": {
    "accessToken": "eyJ...",
    "user": {
      "id": "uuid",
      "name": "Aryan Shah",
      "role": "analyst",
      "status": "active"
    }
  }
}
// Sets httpOnly cookie: refreshToken
```

---

#### POST `/api/auth/refresh`
Rotate refresh token and get a new access token.
Reads `refreshToken` from cookie automatically.
```json
// No request body

// 200 OK
{
  "success": true,
  "data": { "accessToken": "eyJ..." }
}
// Sets rotated httpOnly cookie: refreshToken
```

---

#### POST `/api/auth/logout`
Revoke refresh token.
```json
// No request body

// 200 OK
{
  "success": true,
  "data": { "message": "Logged out successfully" }
}
```

---

### Users — `/api/users`

All routes require `Authorization: Bearer <token>`

#### GET `/api/users` — `admin`
List all users with optional filters.

**Query params:**
| Param  | Type   | Values                       |
|--------|--------|------------------------------|
| role   | string | viewer, analyst, admin       |
| status | string | active, inactive             |
| page   | number | default: 1                   |
| limit  | number | default: 20, max: 100        |
```json
// 200 OK
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "uuid",
        "name": "Aryan Shah",
        "email": "aryan@finvault.dev",
        "role": "analyst",
        "status": "active",
        "created_at": "2025-01-01T00:00:00Z"
      }
    ]
  },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

---

#### GET `/api/users/me` — `any role`
Get own profile.
```json
// 200 OK
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "name": "Aryan Shah",
      "email": "aryan@finvault.dev",
      "role": "analyst",
      "status": "active",
      "created_at": "2025-01-01T00:00:00Z",
      "updated_at": "2025-01-01T00:00:00Z"
    }
  }
}
```

---

#### GET `/api/users/:id` — `admin`
Get a specific user by ID.
```json
// 200 OK
{ "success": true, "data": { "user": { ...} } }

// 404 if not found
{ "success": false, "message": "User not found" }
```

---

#### PATCH `/api/users/me` — `any role`
Update own name or password.
```json
// Request body (all fields optional)
{
  "name": "Aryan S.",
  "currentPassword": "Secure@123",    // required if changing password
  "newPassword": "NewPass@456"
}

// 200 OK
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "name": "Aryan S.", "updated_at": "..." }
  }
}
```

---

#### PATCH `/api/users/:id` — `admin`
Update a user's role or status.
```json
// Request body (at least one required)
{
  "role": "admin",
  "status": "inactive"
}

// 200 OK
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "role": "admin", "status": "inactive" }
  }
}
```

---

#### DELETE `/api/users/:id` — `admin`
Soft delete a user. Admins cannot delete their own account.
```json
// 200 OK
{ "success": true, "data": { "message": "User deleted successfully" } }

// 409 if trying to delete own account
{ "success": false, "message": "You cannot delete your own account" }
```

---

### Records — `/api/records`

All routes require `Authorization: Bearer <token>`

#### GET `/api/records` — `viewer+`
List records with filters and pagination.

**Query params:**
| Param     | Type   | Description                              |
|-----------|--------|------------------------------------------|
| type      | string | income, expense                          |
| category  | string | salary, rent, food, etc.                 |
| startDate | string | YYYY-MM-DD                               |
| endDate   | string | YYYY-MM-DD                               |
| minAmount | number | Minimum amount filter                    |
| maxAmount | number | Maximum amount filter                    |
| sortBy    | string | date, amount, created_at (default: date) |
| sortOrder | string | asc, desc (default: desc)                |
| page      | number | default: 1                               |
| limit     | number | default: 20, max: 100                    |
```json
// 200 OK
{
  "success": true,
  "data": {
    "records": [
      {
        "id": "uuid",
        "amount": "5000.00",
        "type": "income",
        "category": "salary",
        "date": "2025-03-01",
        "notes": "March salary",
        "created_by": { "id": "uuid", "name": "Aryan Shah" },
        "created_at": "2025-03-01T10:00:00Z",
        "updated_at": "2025-03-01T10:00:00Z"
      }
    ]
  },
  "meta": { "page": 1, "limit": 20, "total": 120, "totalPages": 6 }
}
```

---

#### GET `/api/records/:id` — `viewer+`
Get a single record by ID.
```json
// 200 OK
{ "success": true, "data": { "record": { ... } } }

// 404
{ "success": false, "message": "Record not found" }
```

---

#### POST `/api/records` — `admin`
Create a new financial record.
```json
// Request body
{
  "amount": 5000.00,
  "type": "income",
  "category": "salary",
  "date": "2025-03-01",
  "notes": "March salary"     // optional
}

// 201 Created
{
  "success": true,
  "data": {
    "record": {
      "id": "uuid",
      "amount": "5000.00",
      "type": "income",
      "category": "salary",
      "date": "2025-03-01",
      "notes": "March salary",
      "created_at": "2025-03-01T10:00:00Z"
    }
  }
}
```

---

#### PATCH `/api/records/:id` — `admin`
Partially update a record. Send only fields to change.
```json
// Request body
{
  "amount": 5500.00,
  "notes": "March salary + bonus"
}

// 200 OK
{
  "success": true,
  "data": {
    "record": {
      "id": "uuid",
      "amount": "5500.00",
      "notes": "March salary + bonus",
      "updated_at": "..."
    }
  }
}
```

---

#### DELETE `/api/records/:id` — `admin`
Soft delete a record.
```json
// 200 OK
{ "success": true, "data": { "message": "Record deleted successfully" } }
```

---

### Dashboard — `/api/dashboard`

All routes require `Authorization: Bearer <token>`

#### GET `/api/dashboard/summary` — `viewer+`
Total income, expenses, and net balance.

**Query params:** `startDate`, `endDate` (both optional, YYYY-MM-DD)

**Cached:** Redis, 5 min per user + date range
```json
// 200 OK
{
  "success": true,
  "data": {
    "summary": {
      "totalIncome":   "85000.00",
      "totalExpenses": "42000.00",
      "netBalance":    "43000.00",
      "recordCount":   "120",
      "period": {
        "from": "2025-01-01",
        "to": "2025-03-31"
      }
    }
  }
}
```

---

#### GET `/api/dashboard/trends` — `analyst+`
Monthly or weekly income vs expense breakdown.

**Query params:**
| Param  | Type   | Values            | Default  |
|--------|--------|-------------------|----------|
| period | string | monthly, weekly   | monthly  |
| year   | number | e.g. 2025         | all time |

**Cached:** Redis, 10 min per user + period + year
```json
// 200 OK
{
  "success": true,
  "data": {
    "trends": [
      { "period": "2025-01", "income": "30000.00", "expenses": "14000.00", "net": "16000.00" },
      { "period": "2025-02", "income": "27000.00", "expenses": "15000.00", "net": "12000.00" },
      { "period": "2025-03", "income": "28000.00", "expenses": "13000.00", "net": "15000.00" }
    ]
  }
}
```

---

#### GET `/api/dashboard/categories` — `analyst+`
Category-wise totals with percentage breakdown.

**Query params:** `type` (income/expense), `startDate`, `endDate`
```json
// 200 OK
{
  "success": true,
  "data": {
    "categories": [
      { "category": "rent",      "total": "18000.00", "count": "3",  "percentage": "42.86" },
      { "category": "food",      "total": "12000.00", "count": "90", "percentage": "28.57" },
      { "category": "utilities", "total": "6000.00",  "count": "12", "percentage": "14.29" },
      { "category": "transport", "total": "6000.00",  "count": "30", "percentage": "14.29" }
    ]
  }
}
```

---

#### GET `/api/dashboard/recent` — `viewer+`
Most recent transactions.

**Query params:** `limit` (default: 10, max: 50)
```json
// 200 OK
{
  "success": true,
  "data": {
    "recent": [
      {
        "id": "uuid",
        "amount": "5000.00",
        "type": "income",
        "category": "salary",
        "date": "2025-03-01",
        "notes": "March salary",
        "created_at": "2025-03-01T10:00:00Z"
      }
    ]
  }
}
```

---

### Error Reference

| Status | Meaning                          | When                                      |
|--------|----------------------------------|-------------------------------------------|
| 400    | Bad Request                      | Malformed request body                    |
| 401    | Unauthorized                     | Missing, expired, or invalid token        |
| 403    | Forbidden                        | Valid token but insufficient role         |
| 404    | Not Found                        | Resource does not exist                   |
| 409    | Conflict                         | Duplicate email, self-delete attempt      |
| 422    | Unprocessable Entity             | Validation failed (Zod errors returned)   |
| 429    | Too Many Requests                | Rate limit exceeded                       |
| 500    | Internal Server Error            | Unexpected server-side failure            |

---

## Rate Limiting

| Endpoint Group  | Limit                    | Store  |
|-----------------|--------------------------|--------|
| Auth endpoints  | 5 requests / 15 min / IP | Redis  |
| All API routes  | 100 requests / min / IP  | Redis  |

Failed auth attempts count toward the auth limit.
Successful logins do not.

---

## Caching Strategy

| Cache Key Pattern                          | TTL    | Invalidated On              |
|--------------------------------------------|--------|-----------------------------|
| `session:{userId}`                         | 5 min  | User update / delete        |
| `user:{userId}`                            | 15 min | User update / delete        |
| `dashboard:summary:{userId}:{from}:{to}`   | 5 min  | Any record mutation         |
| `dashboard:trends:{userId}:{period}:{year}`| 10 min | Any record mutation         |

Redis failures are non-fatal — all cache operations fall through to PostgreSQL silently.

---

## Assumptions & Design Decisions

**1. Roles are an enum, not a table**
The role set (viewer, analyst, admin) is fixed by business logic.
A separate roles table would add join overhead with no practical benefit here.

**2. Amount is always positive**
The `type` field (income/expense) carries sign semantics.
Storing negative amounts would create ambiguity in aggregation queries.

**3. Records belong to the system, not per-user views**
All admins see all records. There is no per-user record isolation.
This matches a finance dashboard where admins manage company-wide data.

**4. Refresh tokens are stored as SHA-256 hashes**
Raw refresh tokens in the database would be a direct security breach if the DB is compromised.
Hashed storage means stolen DB data cannot be replayed.

**5. Access token is not blacklisted on logout**
Blacklisting access tokens requires a Redis lookup on every request.
Since access tokens expire in 15 minutes, the tradeoff is acceptable.
Only refresh tokens are revoked on logout.

**6. Dashboard cache is user-scoped**
Each user's dashboard cache is independent.
This prevents one user's cache from being poisoned or prematurely invalidated by another user's actions.

**7. Soft delete over hard delete everywhere**
Financial data has audit and compliance implications.
`deleted_at IS NULL` is applied on all active queries via partial indexes.

**8. Raw pg over an ORM**
Dashboard aggregations (SUM with FILTER, window functions, DATE_TRUNC) are
significantly cleaner and more controllable in raw SQL than through ORM abstractions.

**9. No per-user record scoping for viewers/analysts**
Viewers and analysts can read all non-deleted records.
If row-level isolation per user is needed, a `user_id` filter can be added
to `listRecords` based on `req.user.role`.

---

## Available Categories

| Type    | Categories                                              |
|---------|---------------------------------------------------------|
| Income  | salary, investment, freelance                           |
| Expense | food, rent, utilities, transport, healthcare, education, entertainment, other |

---

## Logs

In development, logs are printed to console in human-readable format.
In production, logs are written as structured JSON to:
```
logs/error.log      # error level only
logs/combined.log   # all levels
```

---

## Health Check
```bash
GET /health

# Response
{ "status": "ok", "ts": "2025-03-01T10:00:00.000Z" }
```

---

## Deployment Notes

When deploying to **Vercel** or any serverless platform:

- Use the **Transaction pooler URL** from Supabase (port 6543), not the direct connection
- Set all `.env` values in the platform's environment variable settings
- Ensure `NODE_ENV=production` is set — this enables JSON logging, secure cookies, and SSL on DB connections
- Redis (Upstash) works out of the box over TLS with the `rediss://` URL scheme

---