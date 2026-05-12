-- Workout DNA Database Schema
-- PostgreSQL 16 compatible

-- Enums
CREATE TYPE difficulty_level AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE muscle_group AS ENUM ('chest', 'back', 'shoulders', 'biceps', 'triceps', 'legs', 'glutes', 'core', 'full_body');
CREATE TYPE equipment_type AS ENUM ('dumbbells', 'barbell', 'kettlebell', 'resistance_bands', 'pull_up_bar', 'bench', 'cable_machine', 'smith_machine', 'leg_press', 'bodyweight_only');
CREATE TYPE workout_status AS ENUM ('scheduled', 'in_progress', 'completed', 'skipped');
CREATE TYPE progression_type AS ENUM ('strength', 'endurance', 'flexibility');

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(20),
    height_cm INTEGER,
    weight_kg DECIMAL(5,2),
    fitness_level difficulty_level DEFAULT 'beginner',
    goals TEXT[], -- array of strings: weight_loss, muscle_gain, endurance, etc.
    preferences JSONB, -- notification preferences, workout length preferences, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE
);

-- Equipment table (user's owned equipment)
CREATE TABLE user_equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    equipment_type equipment_type NOT NULL,
    weight_min DECIMAL(5,2), -- minimum weight available (for dumbbells, kettlebells)
    weight_max DECIMAL(5,2), -- maximum weight available
    weight_increment DECIMAL(5,2), -- increment steps (e.g., 2.5 lbs)
    quantity INTEGER DEFAULT 1,
    brand VARCHAR(100),
    model VARCHAR(100),
    purchase_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT chk_weight_range CHECK (weight_min <= weight_max OR weight_min IS NULL),
    CONSTRAINT chk_positive_quantity CHECK (quantity > 0)
);

-- Exercise library (global exercises)
CREATE TABLE exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    primary_muscle muscle_group NOT NULL,
    secondary_muscles muscle_group[], -- array of secondary muscles worked
    difficulty_level difficulty_level NOT NULL,
    required_equipment equipment_type[], -- array of equipment types needed
    alternative_equipment equipment_type[], -- equipment that can substitute
    instructions TEXT, -- step-by-step instructions
    video_url VARCHAR(500), -- URL to demonstration video
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workout templates (generated workouts before user performs them)
CREATE TABLE workouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL, -- e.g., "Upper Body Strength - Day 1"
    description TEXT,
    scheduled_for DATE NOT NULL, -- date the workout is planned for
    status workout_status DEFAULT 'scheduled',
    estimated_duration_minutes INTEGER, -- total estimated time
    actual_duration_minutes INTEGER, -- filled after completion
    calories_burned_estimated INTEGER,
    notes TEXT, -- AI-generated notes or user notes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workout exercises (junction table with exercise details for a specific workout)
CREATE TABLE workout_exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_id UUID REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id UUID REFERENCES exercises(id),
    exercise_order INTEGER NOT NULL, -- order in workout
    sets INTEGER NOT NULL,
    reps VARCHAR(50), -- can be "10-12" or "failure" or "30 sec"
    weight DECIMAL(5,2), -- suggested weight (null for bodyweight)
    rest_seconds INTEGER DEFAULT 60, -- rest between sets
    notes TEXT, -- form tips, etc.
    is_completed BOOLEAN DEFAULT FALSE,
    actual_weight_used DECIMAL(5,2), -- filled during workout
    actual_reps_achieved VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT chk_positive_sets CHECK (sets > 0),
    CONSTRAINT chk_positive_rest CHECK (rest_seconds >= 0)
);

-- Workout logs (completed workouts with user feedback)
CREATE TABLE workout_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_id UUID REFERENCES workouts(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    perceived_exertion INTEGER, -- 1-10 Borg scale
    enjoyment_score INTEGER, -- 1-10
    pain_level INTEGER, -- 0-10 (0=no pain)
    fatigue_level INTEGER, -- 1-10
    notes TEXT, -- user free-form notes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User progression tracking
CREATE TABLE user_progression (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    exercise_id UUID REFERENCES exercises(id),
    progression_type progression_type NOT NULL,
    metric_value DECIMAL(10,2), -- e.g., weight lifted, reps, time
    metric_unit VARCHAR(20), -- kg, lbs, reps, seconds
    achieved_at DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, exercise_id, progression_type, achieved_at) -- prevent duplicates same day
);

-- AI-generated plans cache (for performance)
CREATE TABLE ai_workout_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    plan_data JSONB NOT NULL, -- the full AI-generated plan
    prompt_used TEXT, -- what prompt was sent to AI
    model_used VARCHAR(100), -- which LLM model
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL, -- when plan becomes stale
    used BOOLEAN DEFAULT FALSE
);

-- Indexes for performance
CREATE INDEX idx_user_equipment_user_id ON user_equipment(user_id);
CREATE INDEX idx_exercises_muscle_group ON exercises(primary_muscle);
CREATE INDEX idx_exercises_difficulty ON exercises(difficulty_level);
CREATE INDEX idx_workouts_user_scheduled ON workouts(user_id, scheduled_for);
CREATE INDEX idx_workout_exercises_workout_id ON workout_exercises(workout_id);
CREATE INDEX idx_workout_exercises_exercise_id ON workout_exercises(exercise_id);
CREATE INDEX idx_workout_logs_user_id ON workout_logs(user_id);
CREATE INDEX idx_workout_logs_completed_at ON workout_logs(completed_at);
CREATE INDEX idx_user_progression_user_exercise ON user_progression(user_id, exercise_id);
CREATE INDEX idx_ai_workout_plans_user_expires ON ai_workout_plans(user_id, expires_at);

-- Triggers for updated_at columns
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to tables that need updated_at
DO $$
DECLARE
    tables TEXT[] := ARRAY['users', 'user_equipment', 'exercises', 'workouts', 'workout_exercises', 'user_progression', 'ai_workout_plans'];
    t TEXT;
BEGIN
    FOREACH t IN ARRAY tables LOOP
        EXECUTE format('
            CREATE TRIGGER update_%I_updated_at 
            BEFORE UPDATE ON %I 
            FOR EACH ROW 
            EXECUTE FUNCTION update_updated_at_column();
        ', t, t);
    END LOOP;
END $$;

-- Row Level Security (RLS) Policies
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progression ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_workout_plans ENABLE ROW LEVEL SECURITY;

-- Policies: Users can only access their own data
CREATE POLICY user_own_data ON users
    FOR ALL
    USING (id = current_setting('app.current_user_id')::uuid);

CREATE POLICY user_equipment_own ON user_equipment
    FOR ALL
    USING (user_id = current_setting('app.current_user_id')::uuid);

CREATE POLICY exercises_view_all ON exercises
    FOR SELECT
    USING (TRUE); -- Exercises are public/global

CREATE POLICY workouts_own ON workouts
    FOR ALL
    USING (user_id = current_setting('app.current_user_id')::uuid);

CREATE POLICY workout_exercises_own ON workout_exercises
    FOR ALL
    USING (EXISTS (
        SELECT 1 FROM workouts w WHERE w.id = workout_id AND w.user_id = current_setting('app.current_user_id')::uuid
    ));

CREATE POLICY workout_logs_own ON workout_logs
    FOR ALL
    USING (user_id = current_setting('app.current_user_id')::uuid);

CREATE POLICY user_progression_own ON user_progression
    FOR ALL
    USING (user_id = current_setting('app.current_user_id')::uuid);

CREATE POLICY ai_workout_plans_own ON ai_workout_plans
    FOR ALL
    USING (user_id = current_setting('app.current_user_id')::uuid);

-- Note: Application must set app.current_user_id via:
-- SET app.current_user_id = 'user-uuid-here';
-- This is typically done through a connection pool setup or after authentication.

-- Initial data for exercises (sample)
INSERT INTO exercises (name, description, primary_muscle, secondary_muscles, difficulty_level, required_equipment, alternative_equipment, instructions) VALUES
('Push-up', 'Classic bodyweight chest exercise', 'chest', ARRAY['shoulders', 'triceps'], 'beginner', ARRAY['bodyweight_only'], ARRAY[], '1. Start in plank position with hands shoulder-width apart. 2. Lower body until chest nearly touches floor. 3. Push back up to starting position.'),
('Bodyweight Squat', 'Fundamental lower body exercise', 'legs', ARRAY['glutes', 'core'], 'beginner', ARRAY['bodyweight_only'], ARRAY[], '1. Stand with feet shoulder-width apart. 2. Lower hips back and down as if sitting in chair. 3. Keep chest up and knees behind toes. 4. Return to standing.'),
('Dumbbell Bench Press', 'Chest press with dumbbells', 'chest', ARRAY['shoulders', 'triceps'], 'beginner', ARRAY['dumbbells', 'bench'], ARRAY['barbell'], '1. Lie on bench with dumbbells at chest level. 2. Press dumbbells upward until arms extended. 3. Lower with control.'),
('Pull-up', 'Upper body vertical pull', 'back', ARRAY['biceps', 'shoulders'], 'intermediate', ARRAY['pull_up_bar'], ARRAY['resistance_bands'], '1. Hang from bar with palms facing away. 2. Pull chest to bar. 3. Lower with control.'),
('Dumbbell Row', 'Back horizontal pull', 'back', ARRAY['biceps', 'core'], 'beginner', ARRAY['dumbbells', 'bench'], ARRAY['kettlebell'], '1. Place one knee and hand on bench. 2. Pull dumbbell to hip. 3. Lower with control.');

-- Comments on tables and columns
COMMENT ON TABLE users IS 'Application users';
COMMENT ON COLUMN users.goals IS 'Array of fitness goals like weight_loss, muscle_gain, endurance';
COMMENT ON COLUMN users.preferences IS 'JSONB storing notification preferences, preferred workout length, etc.';
COMMENT ON TABLE user_equipment IS 'Equipment owned by each user';
COMMENT ON TABLE exercises IS 'Global library of exercises';
COMMENT ON TABLE workouts IS 'Generated workout plans for users';
COMMENT ON TABLE workout_exercises IS 'Individual exercises within a workout with specific sets/reps/weight';
COMMENT ON TABLE workout_logs IS 'Record of completed workouts with user feedback';
COMMENT ON TABLE user_progression IS 'Tracking of user progress on specific exercises';
COMMENT ON TABLE ai_workout_plans IS 'Cached AI-generated plans for performance';
