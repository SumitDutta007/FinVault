# FinVault API Documentation

This document is API-only (no setup/deployment details).

---

## Base URLs

- Local: `http://localhost:5000/api`
- Production (current): `https://finvault-3jk5.onrender.com/api`

Health endpoint (outside `/api`):
- `GET /health`

---

## Auth model

- Access token: sent in response body (`accessToken`), used as `Authorization: Bearer <token>`.
- Refresh token: sent as httpOnly cookie (`refreshToken`).
- Standard response envelope:

```json
{
  "success": true,
  "data": {}
}
```

Errors:

```json
{
  "success": false,
  "message": "Error message",
  "errors": {}
}
```

---

## Roles & Access

- `viewer`: read-level access (records list/detail, dashboard summary/recent)
- `analyst`: viewer + trends/categories
- `admin`: full access (records write + user management)

Role hierarchy is enforced by backend middleware.

---

## 1) Auth endpoints (`/auth`)

### POST `/auth/register`
Register a user.

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Strong@123",
  "role": "viewer"
}
```

Notes:
- `role` optional (`viewer | analyst | admin`)
- Password must include uppercase, number, special character

### POST `/auth/login`
Login user.

Request body:

```json
{
  "email": "john@example.com",
  "password": "Strong@123"
}
```

Response data includes `accessToken` and `user`.
Also sets `refreshToken` cookie.

### POST `/auth/refresh`
Rotate refresh token and return new `accessToken`.

- No request body
- Reads `refreshToken` from cookie

### POST `/auth/logout`
Revoke refresh token.

- No request body

---

## 2) Users endpoints (`/users`)

All `/users` routes require Bearer auth.

### GET `/users/me` (any authenticated)
Get own profile.

### PATCH `/users/me` (any authenticated)
Update own profile.

Request body (all optional):

```json
{
  "name": "New Name",
  "currentPassword": "Old@123",
  "newPassword": "NewStrong@123"
}
```

If `newPassword` is provided, `currentPassword` is required.

### GET `/users` (admin)
List users.

Query params:
- `role`: `viewer|analyst|admin`
- `status`: `active|inactive`
- `page`: integer (default `1`)
- `limit`: integer `1..100` (default `20`)

### GET `/users/:id` (admin)
Get user by UUID.

### PATCH `/users/:id` (admin)
Update role/status.

```json
{
  "role": "analyst",
  "status": "active"
}
```

### DELETE `/users/:id` (admin)
Delete user (soft delete behavior depends on service implementation).

---

## 3) Records endpoints (`/records`)

All `/records` routes require Bearer auth.

### GET `/records` (viewer+)
List records with filters/pagination.

Query params:
- `type`: `income|expense`
- `category`: `salary|investment|freelance|food|rent|utilities|transport|healthcare|education|entertainment|other`
- `startDate`: `YYYY-MM-DD`
- `endDate`: `YYYY-MM-DD`
- `minAmount`: positive number
- `maxAmount`: positive number
- `sortBy`: `date|amount|created_at` (default `date`)
- `sortOrder`: `asc|desc` (default `desc`)
- `page`: integer (default `1`)
- `limit`: integer `1..100` (default `20`)

### GET `/records/:id` (viewer+)
Get a single record by UUID.

### POST `/records` (admin)
Create record.

```json
{
  "amount": 1000,
  "type": "income",
  "category": "salary",
  "date": "2026-04-03",
  "notes": "April salary"
}
```

### PATCH `/records/:id` (admin)
Update record (at least one field required).

### DELETE `/records/:id` (admin)
Delete record.

---

## 4) Dashboard endpoints (`/dashboard`)

All `/dashboard` routes require Bearer auth.

### GET `/dashboard/summary` (viewer+)
Query:
- `startDate` (optional, `YYYY-MM-DD`)
- `endDate` (optional, `YYYY-MM-DD`)

### GET `/dashboard/trends` (analyst+)
Query:
- `period`: `monthly|weekly` (default `monthly`)
- `year`: integer `2000..2100` (optional)

### GET `/dashboard/categories` (analyst+)
Query:
- `type`: `income|expense` (optional)
- `startDate` (optional)
- `endDate` (optional)

### GET `/dashboard/recent` (viewer+)
Query:
- `limit`: integer `1..50` (default `10`)

---

## Quick cURL examples

```bash
curl -X POST https://finvault-3jk5.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"Strong@123"}'
```

```bash
curl https://finvault-3jk5.onrender.com/api/users/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

---

## Notes

- API requests from frontend should include credentials for refresh flow (`withCredentials: true`).
- CORS origin is restricted by backend `FRONTEND_URL`.
