# Workout DNA - Specification Document

This document consolidates all requirements from the PRD/MVP for each user role or persona described in the project.

## 1. Busy Professionals (25–45) with Limited Time

### Who they are:
- Full-time workers with long shifts, commutes, and family responsibilities
- Some have prior gym experience; others are starting from scratch

### Core pains (from research):
- "I work a 9‑hour shift… I’m just so overwhelmed by the lack of time."
- Workouts feel like another chore, not a relief.
- Want “a workout as short as possible that I can just fit in anywhere in the day.”

### What this app must solve:
- Give them **short, effective workouts (25–45 minutes)** that still make progress
- Fit into irregular schedules, not just “gym hours.”

### Specific Requirements:
1. **Time-boxed workout generation** - Algorithm must generate workouts completable in 25-45 minutes
2. **Efficient exercise selection** - Prioritize compound movements and full-body routines for maximum efficiency
3. **Flexible scheduling** - Workouts should not require specific time slots; usable during lunch breaks, before/after work, etc.
4. **Progress tracking** - Show measurable progress despite limited weekly frequency
5. **Minimal setup time** - Workouts should require little to no equipment setup/teardown time

## 2. Home‑gym Users with Limited Equipment

### Who they are:
- People with racks, dumbbells, bands, TRX, kettlebells, or tiny apartment setups
- Not a full commercial gym; they know exactly what they own

### Core pains (from research):
- “Is there a site where I can enter the home gym equipment I have?”
- Generic templates assume full‑gym access; they waste time substituting exercises.
- “I want an app that will just populate a routine based on your personal stats and tools.”

### What this app must solve:
- Respect their **exact equipment inventory** and build workouts around it
- Replace “go use the leg press” with smart alternatives they can actually do

### Specific Requirements:
1. **Equipment input system** - Users can specify exactly what equipment they own (dumbbells, bands, etc.)
2. **Equipment-aware exercise selection** - Never recommend exercises requiring unavailable equipment
3. **Smart substitution algorithms** - When an ideal exercise isn't possible, suggest the best alternative based on available equipment
4. **Equipment progression tracking** - Track progress within the constraints of available equipment
5. **Home-gym optimization** - Maximize results with limited equipment through exercise variation and programming

## 3. Gym‑goers Who Feel “Stuck” or Plateauing

### Who they are:
- Lifters 6–18 months in, hitting a wall on strength or muscle gains
- Frustrated with “stale routines and overtraining”

### Core pains (from research):
- “I seem to be stuck on a lot of weight exercises… I haven’t been able to increase the weight.”
- StrongLifts 5x5 users feel demotivated when “you start having to de‑load lifts more often.”
- Don’t know how to tweak programs or adjust volume for bench and deadlift.

### What this app must solve:
- Auto‑detect plateaus and adjust intensity, volume, or exercise selection
- Provide **progression without requiring them to design periodization**

### Specific Requirements:
1. **Plateau detection algorithms** - Identify when progress has stalled on specific lifts/metrics
2. **Automatic programming adjustments** - Modify volume, intensity, or exercise selection when plateaus detected
3. **Exercise variation engine** - Regularly introduce new exercises to prevent adaptation plateaus
4. **Deload/recovery suggestions** - Suggest appropriate recovery periods when needed
5. **Advanced programming techniques** - Implement techniques like wave loading, undulating periodization automatically
6. **Strength vs. hypertrophy tracking** - Differentiate between different types of progression

## 4. People Coming Back from Injury or Long Breaks

### Who they are:
- Formerly fit, now rebuilding after months or years off
- May have bulging discs, labral tears, inflamed joints, or shoulder issues

### Core pains (from research):
- “I’m terrified of re‑injury. If I felt any kind of pain, I stopped.”
- Began with “NO WEIGHT” exercises because they were scared.
- “I went from my peak body image… got injured and lost most of my progress.”

### What this app must solve:
- Offer **conservative, pain‑aware progression** that doesn’t push into injury
- Provide emotional reassurance: “create your new self,” not “you’re failing your old self.”

### Specific Requirements:
1. **Pain/injury tracking** - Allow users to log pain levels, discomfort, or injury concerns
2. **Conservative progression algorithms** - Prioritize joint health and pain-free movement over rapid progression
3. **Exercise modification library** - Provide safer alternatives for common exercises (e.g., floor press instead of bench press)
4. **Gradual reintroduction protocols** - Start with very low intensity and volume, gradually building back
5. **Mindset-focused language** - Use encouraging, non-comparative language in all communications
6. **Professional boundaries** - Clearly state when to consult healthcare professionals vs. when app guidance is appropriate
7. **Re-injury prevention** - Monitor for signs of overtraining or compensatory patterns that could lead to injury

## 5. Cross-User Requirements (Apply to All Personas)

### 5.1 Core Problem: “I don’t know what to do today; I’m tired of planning.”
- **Solution:** The app generates a **daily workout tailored to fitness level, goals, and available equipment**, with clear instructions and no decision fatigue.
- **Requirements:**
  - Daily workout generation based on user profile
  - Clear exercise instructions with form cues
  - Minimal user input required day-to-day
  - Workout appears immediately upon app opening

### 5.2 Core Problem: “I’m afraid of hurting myself or doing the wrong thing.”
- **Solution:** The app uses **safe, evidence‑informed programming** and avoids pushing into risky volume or form breakdown.
- **Requirements:**
  - Exercise selection based on proven movement patterns
  - Appropriate rep/set schemes for user's experience level
  - Form guidance and common mistake warnings
  - Progressive overload principles applied conservatively
  - Alternative exercises for movements user finds uncomfortable

### 5.3 Core Problem: “Workouts feel stale and boring after a few weeks.”
- **Solution:** The app **automatically varies structure and exercises** over time while still progressing toward goals.
- **Requirements:**
  - Exercise rotation system to prevent monotony
  - Periodic workout structure changes (different splits, formats)
  - Novel exercise introductions based on equipment availability
  - Challenge variations to keep workouts engaging
  - User preference learning (liked/disliked exercises)

### 5.4 Additional Universal Requirements:

#### Authentication & User Profiles
- Secure user registration and login
- Profile storage (age, weight, height, fitness level, goals)
- Goal selection (strength, hypertrophy, endurance, weight loss, general fitness)
- Preference storage (liked/disliked exercises, preferred workout times)

#### Workout Generation Engine
- AI-powered workout creation using LLMs (OpenRouter API)
- Equipment-aware exercise selection
- Goal-aligned programming (strength vs. endurance focus)
- Time-constrained workout fitting
- Progressive overload implementation

#### Exercise Library
- Comprehensive exercise database with:
  - Primary/secondary muscle groups
  - Difficulty levels (beginner/intermediate/advanced)
  - Required equipment
  - Alternative equipment options
  - Instructional cues and common mistakes
  - Video demonstration links (optional)
  - Safety considerations

#### Progress Tracking
- Workout completion logging
- Strength progression tracking (weight lifted over time)
- Endurance tracking (reps at given weight)
- Consistency metrics (workouts per week/month)
- Personal records for key lifts
- Body measurement tracking (optional)
- Subjective feedback (energy, enjoyment, pain levels)

#### Equipment Management
- Custom equipment inventory per user
- Equipment details (weight ranges, brands, limitations)
- Equipment-based exercise filtering
- Progression tracking within equipment constraints
- Gift/new equipment addition workflow

#### AI Workout Generation
- Prompt engineering for different user personas
- Context injection (user stats, equipment, goals, recent workouts)
- Response parsing into structured workout format
- Fallback mechanisms for API failures
- Workout validation (balanced muscle groups, appropriate volume)

#### Safety Features
- Pain/injury logging and workout modification
- Form check recommendations
- Overtraining detection
- Recovery recommendation system
- Exercise substitution for limitations
- Proper warm-up/cool-down inclusion

#### User Experience
- Clear, actionable workout presentation
- Rest timers and workout tracking interface
- Simple completion marking (sets/reps/weight)
- Post-workout feedback collection
- Progress visualization (charts, graphs)
- Achievement/badget system for consistency
- Non-punitive, encouraging messaging

#### Technical Requirements (from ARCHITECTURE.md)
- **Frontend:** Next.js with React/TanStack Start, Tailwind CSS, Zustand state management
- **Backend:** Node.js/Express with TypeScript, Prisma ORM, PostgreSQL
- **Authentication:** JWT access/refresh tokens with bcryptjs password hashing
- **AI Integration:** OpenRouter API for workout generation
- **DevOps:** Docker containerization for PostgreSQL, local development via WSL2
- **Security:** Environment variables for secrets, input validation, HTTP-only cookies