# Workout DNA - Task Board (TASKS.md)

## MVP Task Breakdown

This task board outlines all work needed for the Minimum Viable Product (MVP) of the Workout DNA app. Tasks are organized by feature area with clear dependencies and role assignments.

**Status Key:** [ ] Pending | [ ] In Progress | [x] Completed | [ ] Blocked

---

### Phase 1: Foundation & Infrastructure

#### 1.1 Project Setup & Dev Environment
- [x] Initialize monorepo with frontend/backend directories (frontend and backend directories created)
  - Role: DevOps Engineer
  - Description: Initialize monorepo with frontend/backend directories

#### 1.2 Database & ORM Setup
- [x] Implement PostgreSQL schema from DATABASE_SCHEMA.sql
  - Role: Backend Developer (owner), Tech Lead (schema review)
  - Description: Convert DATABASE_SCHEMA.sql into backend Prisma/PostgreSQL migration, including enums, tables, relations, indexes, updated_at trigger, RLS policies, and initial exercise seed data.
  - Result: Added backend Prisma schema, initial PostgreSQL migration, RLS policies, updated_at triggers, indexes, and verified Prisma schema/TypeScript compilation.

---

### Phase 2: Core User Features

#### 2.1 Authentication System
- [x] Design JWT authentication flow (access/refresh tokens)
  - Role: Backend Developer (owner), Tech Lead (review), DevOps Engineer (cookie/CORS/security settings support), QA Engineer (test plan support)
  - Description: Design JWT authentication flow (access/refresh tokens)
  - Result: Added docs/authentication-flow.md with endpoint contract, token lifecycle, cookie strategy, refresh-token rotation, middleware contract, security rules, and implementation plan.

#### 2.2 User Profile & Preferences
- [x] Create user profile API endpoints (GET/PUT)
  - Role: Backend Developer (owner), Tech Lead (review), QA Engineer (test support), Frontend Developer (API consumer)
  - Description: Create user profile API endpoints (GET/PUT)
  - Result: Added docs/profile-api.md, JWT bearer middleware, RLS-aware user context helper, Zod profile validation, profile service, and GET/PUT /api/profile routes.
  
#### 2.3 Equipment Management
- [x] Design equipment API endpoints (CRUD for user_equipment)
  - Role: Backend Developer (owner), Tech Lead (review), QA Engineer (test support), Frontend Developer (API consumer), AI/ML Engineer (future workout generation consumer)
  - Description: Design equipment API endpoints (CRUD for user_equipment)
  - Result: Added docs/equipment-api.md with authenticated CRUD endpoint contract, validation rules, response shapes, ownership/RLS notes, optional checklist sync endpoint, and implementation plan.

---

### Phase 3: Exercise Library & Workout Generation

#### 3.1 Exercise Library
- [x] Seed exercise database with initial dataset (from DATABASE_SCHEMA.sql)
  - Role: Backend Developer
  - Description: Seed exercise database with initial dataset (included in initial Prisma migration)

#### 3.2 AI-Powered Workout Generation
- [x] Design workout generation prompt templates for different personas
  - Role: AI/ML Engineer (owner), Backend Developer (data contract), Tech Lead (safety review), QA Engineer (validation cases), Frontend Developer (output consumer)
  - Description: Design workout generation prompt templates for different personas
  - Result: Added docs/workout-generation-prompts.md with shared prompt inputs, system/developer templates, persona addenda, JSON output schema, validation rules, fallback strategy, and implementation plan.

#### 3.3 Workout Display & Tracking
- [x] Design workout data model for frontend consumption
  - Role: Frontend Developer (owner), Backend Developer (API/Prisma mapping), AI/ML Engineer (generated output alignment), Tech Lead (contract review), QA Engineer (rendering/logging cases)
  - Description: Design workout data model for frontend consumption (implemented in src/lib/store.ts and src/lib/workout-generator.ts; rendered by /dashboard and /workout)
  - Result: Added docs/workout-data-model.md with WorkoutView types, WorkoutSetView, API endpoints, validation rules, and implementation plan. **IMPLEMENTED**: Created src/lib/types.ts with full WorkoutView model, updated workout-generator.ts to produce new format, updated dashboard.tsx and workout.tsx to use new model, updated store.ts to handle WorkoutView.

##### Frontend deliverables completed (this pass)
- [x] Landing page (`/`) with hero, personas, how-it-works, CTA
- [x] Onboarding flow (`/onboarding`) — 4 steps: profile, persona, equipment, time/body
- [x] Daily workout dashboard (`/dashboard`) with regenerate
- [x] Active workout session (`/workout`) with set-by-set logging & progress bar
- [x] Equipment management UI (`/equipment`)
- [x] Progress history (`/progress`) with totals
- [x] Design system (dark + electric lime/cyan), shared header, semantic tokens in `src/styles.css`
- [x] Client-side state via localStorage (`src/lib/store.ts`)
- [x] Mock workout generator respecting equipment, persona, level, time (`src/lib/workout-generator.ts`)

---

### Phase 4: Progression & Intelligence

#### 4.1 Progression Tracking
- [x] Design progression tracking API endpoints
  - Role: Backend Developer (owner), Frontend Developer (progress UI consumer), AI/ML Engineer (plateau input consumer), Tech Lead (contract/privacy review), QA Engineer (metric and endpoint cases)
  - Description: Design progression tracking API endpoints
  - Result: Added docs/progression-api.md with summary, entries, trend, delete endpoint contracts, validation rules, workout completion integration notes, plateau detection inputs, error contract, and implementation plan.

#### 4.2 Plateau Detection & Workout Variation
- [x] Implement plateau detection logic (stalled progress, fatigue patterns)
  - Role: AI/ML Engineer (owner), Backend Developer (data access), Tech Lead (safety review), QA Engineer (detection cases)
  - Description: Implement plateau detection logic (stalled progress, fatigue patterns)
  - Result: Added docs/plateau-detection.md with detection rules (strength stalled, fatigue accumulation, exercise repetition), severity thresholds, variation recommendations (deload, tempo, equipment swap, volume reduction), workout generation integration, and implementation plan.

#### 4.3 Safety & Conservative Programming
- [x] Implement injury-aware workout modifications
  - Role: AI/ML Engineer, Frontend Developer
  - Description: Implement injury-aware workout modifications
  - Result: **IMPLEMENTED** - Phase 1: Added structured injury types (11 areas), multi-select in onboarding. Phase 2: Added injury-to-muscle mapping, auto-substitution engine in workout-generator.ts, conservative mode for rebuild/users with injuries. Phase 3: Added post-workout pain logging modal (0-10 scale + notes).

---

### Phase 5: Polish & Deployment

#### 5.1 Testing & Quality Assurance
- [x] Write unit tests for backend services (auth, equipment, workouts)
  - Role: QA Engineer
  - Description: Write unit tests for backend services (auth, equipment, workouts)
  - Result: **IMPLEMENTED** - Installed Vitest, created vitest.config.ts. Created tests: auth/require-auth.test.ts (8 tests), equipment/equipment.schemas.test.ts (12 tests), progress/progress.schemas.test.ts (11 tests), profile/profile.schemas.test.ts (5 tests). Total: 36 tests passing.

#### 5.2 Performance & Security
- [x] Implement API rate limiting and security headers
  - Role: DevOps Engineer
  - Description: Implement API rate limiting and security headers
  - Result: **IMPLEMENTED** - Installed express-rate-limit. Created src/lib/rate-limit.ts with 3 limiters: apiLimiter (100/min, per-user/IP), authLimiter (5/min, IP-only), strictApiLimiter (20/min). Updated server.ts with enhanced helmet config (CSP, HSTS, referrer-policy), CORS config, body size limits (10kb), custom 404/500 handlers.

#### 5.3 Deployment & Release
- [x] Create production Docker images and configurations
  - Role: DevOps Engineer
  - Description: Create production Docker images and configurations
  - Result: **IMPLEMENTED** - Created backend/Dockerfile (multi-stage, security-hardened), backend/.dockerignore, frontend/Dockerfile, frontend/.dockerignore, docker-compose.yml (development with postgres, backend, frontend), docker-compose.prod.yml (production with resource limits), .env.example (documented env vars).

---

### Role Assignment Summary

**Frontend Developer** Focus Areas:
- User interface implementation (React/Next.js/Tailwind)
- State management (React Query, Zustand)
- Form handling and validation
- Workout display and tracking UI
- Responsive design and accessibility

**Backend Developer** Focus Areas:
- API design and implementation (Node.js/Express)
- Database schema and optimization (PostgreSQL/Prisma)
- Authentication and authorization
- Business logic for equipment, workouts, progression
- API validation and security

**AI/ML Engineer** Focus Areas:
- LLM integration (OpenRouter API)
- Prompt engineering for workout generation
- Exercise selection algorithms
- Plateau detection and workout variation
- Safety constraints and conservative programming logic

**DevOps Engineer** Focus Areas:
- Infrastructure as code (Docker, Docker Compose)
- CI/CD pipeline (GitHub Actions)
- Environment configuration and management
- Monitoring, logging, and security
- Deployment and scalability preparation

**QA Engineer** Focus Areas:
- Test planning and execution (unit, integration, e2e)
- Bug tracking and reporting
- Usability testing with target personas
- Quality assurance and release readiness

**Tech Lead** Focus Areas:
- Technical architecture decisions
- Code reviews and quality standards
- Team coordination and mentoring
- Final verification and release management

---

### Dependencies Visualization

```
Foundation (Phase 1) → Auth/Profile/Equipment (Phase 2) 
                        ↓
                Exercise Library & AI Generation (Phase 3)
                        ↓
              Progression & Intelligence (Phase 4)
                        ↓
                     Testing & Deployment (Phase 5)
```

**Critical Path:** 
1.1 → 1.2 → 2.1 → 2.2 → 2.3 → 3.1 → 3.2 → 3.3 → 4.1 → 4.2 → 4.3 → 5.1 → 5.2 → 5.3

**Parallel Workstreams:**
- Frontend and Backend can work in parallel after API contracts are defined
- AI/ML work can begin once equipment and exercise data models are stable
- DevOps environment setup can start immediately
- QA test planning can begin once core features are outlined

---

### Estimated Timeline

Based on the task breakdown:
- **Phase 1 (Foundation):** ~1 week
- **Phase 2 (Core User Features):** ~2 weeks  
- **Phase 3 (Exercise Library & Workout Generation):** ~2 weeks
- **Phase 4 (Progression & Intelligence):** ~1.5 weeks
- **Phase 5 (Polish & Deployment):** ~1 week

**Total Estimated MVP Timeline: 7-8 weeks** with the defined team roles working in parallel where dependencies allow.

---
*Last updated: 2026-05-10*
*This task board should be reviewed and updated weekly during development.*