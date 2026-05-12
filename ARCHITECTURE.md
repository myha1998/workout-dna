# Workout DNA - Architecture Document

## Tech Stack

Based on the project requirements and decisions documented in the PRD and task board, the following technology stack has been selected:

### Frontend
- **Framework**: Next.js with React (using TanStack Start as mentioned by user)
- **Styling**: Tailwind CSS
- **State Management**: Zustand (mentioned in TASKS.md as src/lib/store.ts)
- **Build Tool**: Next.js built-in compiler
- **Language**: TypeScript

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma ORM (version 4.16.2)
- **Database**: PostgreSQL 16
- **Authentication**: JWT (Access/Refresh tokens) with bcryptjs for password hashing
- **API Design**: RESTful API endpoints

### DevOps & Infrastructure
- **Containerization**: Docker
- **Database Deployment**: Docker container (`workout-dna-postgres`)
- **Development Environment**: WSL2 on Windows with Docker Desktop integration
- **Version Control**: Git/GitHub
- **Package Management**: npm

### AI/ML Components
- **LLM Provider**: OpenRouter API (for workout generation)
- **Prompt Engineering**: Custom templates for different user personas
- **Exercise Selection**: Algorithm-based selection respecting equipment constraints

### Development Tools
- **Code Formatting**: Prettier
- **Linting**: ESLint
- **Type Checking**: TypeScript
- **Debugging**: Node.js inspector, Chrome DevTools

## Data Model & Architecture Decisions

### Database Schema (PostgreSQL)
The Prisma schema reflects the existing PostgreSQL database structure with the following key entities:

1. **Users** - Core user profiles with authentication, fitness level, goals, preferences
2. **Exercises** - Exercise library with muscle groups, difficulty levels, equipment requirements
3. **User Equipment** - Tracks what equipment each user owns (with constraints)
4. **User Progression** - Tracks user progress on specific exercises over time
5. **Workouts** - Scheduled workout plans
6. **Workout Exercises** - Individual exercises within a workout (sets, reps, weight)
7. **Workout Logs** - Completed workout sessions with user feedback
8. **AI Workout Plans** - Generated workout plans from the AI system

### Key Architecture Decisions

#### 1. Prisma ORM Selection
- Chosen for type-safe database access in Node.js/TypeScript backend
- Provides automatic migration generation and type safety
- Acts as single source of truth for database schema
- Supports PostgreSQL with advanced features (JSON fields, enums, etc.)

#### 2. JWT Authentication Flow
- Access tokens (15-minute expiry) for API authentication
- Refresh tokens (7-day expiry) for obtaining new access tokens
- Passwords hashed with bcryptjs (salt rounds: 12)
- Stateless authentication suitable for microservices architecture

#### 3. Modular Backend Structure
- Separation of concerns: controllers, services, middleware, utils
- Prisma client initialized as singleton for performance
- Environment-based configuration via .env file
- Error handling middleware for consistent API responses

#### 4. Frontend-Backend Contract
- RESTful API endpoints with consistent response format
- JSON data interchange
- Protected routes requiring JWT validation
- CORS configuration for development/production environments

#### 5. Security Considerations
- Environment variables for secrets (never committed)
- HTTP-only cookies for refresh token storage
- Input validation and sanitization
- Rate limiting planned for production deployment
- Security headers (helmet.js equivalent)

#### 6. Scalability Patterns
- Horizontal scaling capable (stateless backend)
- Database connection pooling via Prisma
- Caching layer ready for implementation (Redis)
- CDN-friendly static asset serving

#### 7. Development Workflow
- Feature branches via Git Flow
- Pull request reviews required
- Automated testing planned (unit, integration)
- Database migrations managed through Prisma
- Environment-specific configuration (dev/staging/prod)

### Component Interaction Flow

1. **User Authentication**:
   - Frontend → POST /api/auth/login (credentials)
   - Backend → Validate credentials → Generate JWT pair
   - Frontend → Store access token (memory), refresh token (httpOnly cookie)
   - Subsequent requests → Authorization: Bearer <access_token>

2. **Workout Generation**:
   - Frontend → POST /api/workouts/generate (user preferences, equipment)
   - Backend → Validate user → Call OpenRouter API with prompt
   - Backend → Parse AI response → Store workout plan
   - Frontend → Display generated workout

3. **Exercise Tracking**:
   - Frontend → PUT /api/workouts/log (completed sets, reps, weight)
   - Backend → Update workout_logs → Calculate progression
   - Backend → Update user_progression if PR achieved
   - Frontend → Show progress updates

### Technology Justification

| Requirement | Chosen Technology | Justification |
|-------------|-------------------|---------------|
| Relational Data | PostgreSQL | ACID compliance for financial/user data, complex relationships (users→workouts→exercises) |
| Type Safety | TypeScript + Prisma | Eliminates runtime type errors, provides autocomplete, catches errors at compile time |
| Rapid Development | Next.js | File-based routing, API routes, excellent DX, built-in optimization |
| Styling | Tailwind CSS | Utility-first approach, rapid UI development, consistent design |
| Authentication | JWT | Stateless, scalable, industry standard for SPA applications |
| AI Integration | OpenRouter API | Access to multiple LLMs, cost-effective, easy to switch models |
| Equipment Tracking | Custom JSON fields | Flexible to accommodate various equipment types without schema changes |