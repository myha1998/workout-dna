# User Profile API Plan

## Task Validation

This task needs a short plan because profile endpoints sit behind authentication, must avoid leaking password data, and must work with the PostgreSQL row-level security context already defined in the schema.

## Role Assignment

- Owner: Backend Developer
- Supporting review: Tech Lead
- Test support: QA Engineer
- Frontend consumer: Frontend Developer, when replacing localStorage profile state with API calls

## Endpoint Contract

### `GET /api/profile`

Returns the authenticated user's profile.

Authentication:

- Requires `Authorization: Bearer <access-token>`.
- Access token must contain `type: "access"` and `sub: <user-id>`.

Success response:

```json
{
  "profile": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "Ada",
    "lastName": "Lovelace",
    "dateOfBirth": "1990-01-01",
    "gender": "female",
    "heightCm": 170,
    "weightKg": 68.5,
    "fitnessLevel": "beginner",
    "goals": ["strength"],
    "preferences": {},
    "createdAt": "2026-05-10T00:00:00.000Z",
    "updatedAt": "2026-05-10T00:00:00.000Z",
    "lastLogin": null,
    "isActive": true
  }
}
```

### `PUT /api/profile`

Updates editable profile fields for the authenticated user.

Allowed fields:

- `firstName`
- `lastName`
- `dateOfBirth`
- `gender`
- `heightCm`
- `weightKg`
- `fitnessLevel`
- `goals`
- `preferences`

Not editable here:

- `id`
- `email`
- `passwordHash`
- `createdAt`
- `updatedAt`
- `lastLogin`
- `isActive`

## Implementation Notes

- The route is mounted at `/api/profile`.
- `requireAuth` validates bearer JWT access tokens.
- Profile reads and writes use `withUserContext`, which sets `app.current_user_id` inside the Prisma transaction so database RLS policies can apply.
- Zod validates update payloads and rejects unknown fields.
- Responses intentionally omit `passwordHash`.

## Follow-Up Work

- Add full auth endpoints so the frontend can obtain valid access tokens.
- Add integration tests once a test database is available.
- Connect frontend onboarding/profile state to these endpoints after auth is implemented.