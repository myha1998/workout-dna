# JWT Authentication Flow

## Task Validation

This task needs a plan because authentication affects the backend API contract, frontend session behavior, database shape, and security posture. The task is design-only: it defines the flow and implementation contract, but it does not yet implement auth endpoints.

## Role Assignment

- Owner: Backend Developer
- Supporting review: Tech Lead
- Security support: DevOps Engineer, when cookie, CORS, rate limit, and production secret settings are wired
- QA support: QA Engineer, when endpoint and session tests are created

## Recommended Flow

Use short-lived JWT access tokens and long-lived refresh tokens with server-side session persistence.

- Access token lifetime: 15 minutes
- Refresh token lifetime: 7 days
- Access token transport: `Authorization: Bearer <token>` header
- Refresh token transport: `HttpOnly`, `Secure`, `SameSite=Lax` cookie
- Password hashing: bcrypt with 12 salt rounds
- Token signing: separate secrets for access and refresh tokens
- Refresh-token handling: rotate refresh tokens on every refresh request
- Logout: revoke the active refresh-token session server-side and clear the cookie

## Required API Endpoints

### `POST /api/auth/register`

Creates a user and starts a session.

Request body:

```json
{
  "email": "user@example.com",
  "password": "strong-password",
  "firstName": "Ada",
  "lastName": "Lovelace"
}
```

Success response:

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "Ada",
    "lastName": "Lovelace"
  },
  "accessToken": "jwt"
}
```

### `POST /api/auth/login`

Validates credentials, creates a refresh-token session, sets refresh cookie, and returns an access token.

### `POST /api/auth/refresh`

Reads refresh token from the cookie, validates the persisted session, rotates the refresh token, sets a new cookie, and returns a new access token.

### `POST /api/auth/logout`

Revokes the current refresh-token session and clears the refresh cookie.

### `GET /api/auth/me`

Returns the currently authenticated user from the access token.

## JWT Claims

Access token claims:

```json
{
  "sub": "user-id",
  "email": "user@example.com",
  "type": "access",
  "iat": 1710000000,
  "exp": 1710000900
}
```

Refresh token claims:

```json
{
  "sub": "user-id",
  "sid": "session-id",
  "type": "refresh",
  "iat": 1710000000,
  "exp": 1710604800
}
```

## Database Addition Needed Before Implementation

The current schema has users, but no session table. Add a refresh-token session table before implementing endpoint logic.

Recommended table: `auth_sessions`

Fields:

- `id` UUID primary key
- `user_id` UUID references `users(id)` on delete cascade
- `refresh_token_hash` text not null
- `user_agent` text nullable
- `ip_address` varchar nullable
- `expires_at` timestamptz not null
- `revoked_at` timestamptz nullable
- `created_at` timestamptz default now
- `updated_at` timestamptz default now

Indexes:

- `auth_sessions_user_id_idx` on `user_id`
- `auth_sessions_expires_at_idx` on `expires_at`

Store only a hash of the refresh token. Never store raw refresh tokens.

## Middleware Contract

Protected routes use `requireAuth` middleware:

1. Read `Authorization` header.
2. Verify access token signature and `type === "access"`.
3. Load active user by `sub`.
4. Attach authenticated user context to the request.
5. Set PostgreSQL session context before protected Prisma queries when RLS is active: `SET LOCAL app.current_user_id = '<user-id>'` inside the same transaction.

## Error Contract

Use consistent status codes:

- `400` invalid request body
- `401` missing, expired, or invalid token
- `403` authenticated but not allowed
- `409` email already exists
- `429` too many auth attempts

Example error:

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password."
  }
}
```

## Security Rules

- Do not expose `password_hash` in API responses.
- Use timing-safe token hash comparisons where practical.
- Rate-limit login, register, and refresh endpoints.
- Use strong random token IDs or JWT IDs for refresh sessions.
- Rotate refresh tokens on refresh.
- Revoke the session if an already-rotated refresh token is reused.
- Keep secrets in `.env`, never committed.

## Implementation Plan

1. Add backend auth dependencies: `jsonwebtoken`, `bcryptjs`, `cookie-parser`, and matching TypeScript types.
2. Add `auth_sessions` to Prisma schema and a migration.
3. Add environment variables for access/refresh secrets and cookie settings.
4. Create auth utilities for hashing passwords, signing tokens, verifying tokens, hashing refresh tokens, and setting/clearing cookies.
5. Create auth controller/service files for register, login, refresh, logout, and me.
6. Add `requireAuth` middleware and request user typing.
7. Add validation schemas with Zod.
8. Add unit/integration tests for success, invalid credentials, refresh rotation, logout, and expired tokens.

## Human Input Needed

No human decision is needed for the design. During implementation, confirm the frontend origin and deployment domain so cookie `Secure`, `SameSite`, and CORS settings can be finalized.