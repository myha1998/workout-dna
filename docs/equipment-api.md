# Equipment API Endpoint Design

## Task Validation

This task needs a plan because `user_equipment` is used by multiple parts of the MVP: onboarding, equipment management UI, workout generation, exercise filtering, and future progression logic. The task is design-only: it defines the API contract for CRUD endpoints, but does not yet implement the routes.

## Role Assignment

- Owner: Backend Developer
- Supporting review: Tech Lead
- Test support: QA Engineer
- Frontend consumer: Frontend Developer
- Future downstream consumer: AI/ML Engineer, when workout generation starts using equipment constraints

## Auth And Ownership

All equipment endpoints require `Authorization: Bearer <access-token>`.

The backend must only read and write equipment rows for `req.auth.userId`. Do not accept `userId` in request bodies. Use the existing authenticated user context and PostgreSQL RLS helper pattern from the profile API work.

## Equipment Types

Allowed `equipmentType` values must match the PostgreSQL/Prisma enum:

- `dumbbells`
- `barbell`
- `kettlebell`
- `resistance_bands`
- `pull_up_bar`
- `bench`
- `cable_machine`
- `smith_machine`
- `leg_press`
- `bodyweight_only`

The frontend currently uses a subset of these. The API should support the full enum so future UI can expose the rest without a backend change.

## Response Shape

Equipment item:

```json
{
  "id": "uuid",
  "equipmentType": "dumbbells",
  "weightMin": 5,
  "weightMax": 50,
  "weightIncrement": 5,
  "quantity": 2,
  "brand": "Rogue",
  "model": "Hex Dumbbell",
  "purchaseDate": "2026-01-15",
  "notes": "Pair set in 5 lb jumps",
  "createdAt": "2026-05-10T00:00:00.000Z",
  "updatedAt": "2026-05-10T00:00:00.000Z"
}
```

Decimal values should be serialized as JavaScript numbers in API responses.

## Endpoints

### `GET /api/equipment`

Returns all equipment rows for the authenticated user, sorted by `equipmentType`, then `createdAt`.

Success response:

```json
{
  "equipment": []
}
```

### `POST /api/equipment`

Creates one equipment row for the authenticated user.

Request body:

```json
{
  "equipmentType": "dumbbells",
  "weightMin": 5,
  "weightMax": 50,
  "weightIncrement": 5,
  "quantity": 2,
  "brand": "Rogue",
  "model": "Hex Dumbbell",
  "purchaseDate": "2026-01-15",
  "notes": "Pair set in 5 lb jumps"
}
```

Validation rules:

- `equipmentType` is required.
- `quantity` defaults to `1` and must be greater than `0`.
- `weightMin`, `weightMax`, and `weightIncrement` are optional positive numbers.
- If both `weightMin` and `weightMax` are present, `weightMin <= weightMax`.
- `purchaseDate` must be `YYYY-MM-DD` when provided.
- String fields should be trimmed and length-limited.

Success response: `201 Created`

```json
{
  "equipment": { "id": "uuid" }
}
```

### `GET /api/equipment/:equipmentId`

Returns one equipment row owned by the authenticated user.

Errors:

- `404 EQUIPMENT_NOT_FOUND` if the row does not exist or does not belong to the user.

### `PUT /api/equipment/:equipmentId`

Updates one equipment row owned by the authenticated user.

Allowed fields:

- `equipmentType`
- `weightMin`
- `weightMax`
- `weightIncrement`
- `quantity`
- `brand`
- `model`
- `purchaseDate`
- `notes`

Do not allow updates to:

- `id`
- `userId`
- `createdAt`
- `updatedAt`

### `DELETE /api/equipment/:equipmentId`

Deletes one equipment row owned by the authenticated user.

Success response:

```json
{
  "deleted": true
}
```

## Optional Bulk Sync Endpoint

The current frontend equipment UI behaves like a selected checklist. To make that migration simple, add this endpoint during implementation if the frontend will move directly from localStorage to API-backed checklist state.

### `PUT /api/equipment/selection`

Accepts a simple list of equipment types and replaces the user's simple inventory selection.

Request body:

```json
{
  "equipmentTypes": ["bodyweight_only", "dumbbells", "bench"]
}
```

Implementation behavior:

- Upsert one row per listed equipment type with default `quantity = 1`.
- Remove user equipment rows whose type is not in the incoming list, only if they have no detailed fields set.
- Always preserve detailed equipment rows unless the user explicitly deletes them through `DELETE /api/equipment/:equipmentId`.

This endpoint is optional because the core CRUD endpoints are enough for the backend MVP, but it will make frontend integration much smoother.

## Error Contract

Use the same API error shape as profile/auth:

```json
{
  "error": {
    "code": "INVALID_EQUIPMENT_INPUT",
    "message": "Equipment payload is invalid.",
    "issues": []
  }
}
```

Status codes:

- `400` invalid body or invalid UUID path param
- `401` missing or invalid access token
- `404` equipment row not found for current user
- `409` duplicate or conflicting equipment row, if uniqueness is added later
- `500` unexpected server error

## Implementation Plan

1. Add `equipment.schemas.ts` with Zod create/update/params validation.
2. Add `equipment.service.ts` using Prisma and `withUserContext`.
3. Add `equipment.routes.ts` protected by `requireAuth`.
4. Mount the router at `/api/equipment` in `server.ts`.
5. Convert Prisma Decimal/date values into frontend-friendly JSON response values.
6. Add tests for list, create, get, update, delete, ownership isolation, and validation failures when a test DB is available.
7. Consider the optional `PUT /api/equipment/selection` endpoint when frontend API migration begins.

## Human Input Needed

No human decision is needed for the design. During implementation, confirm whether you want the first frontend integration to use detailed CRUD forms or a simple checklist sync endpoint matching the current UI.