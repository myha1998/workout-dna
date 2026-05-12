-- Workout DNA initial database schema
-- PostgreSQL 16 compatible

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TYPE difficulty_level AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE muscle_group AS ENUM ('chest', 'back', 'shoulders', 'biceps', 'triceps', 'legs', 'glutes', 'core', 'full_body');
CREATE TYPE equipment_type AS ENUM ('dumbbells', 'barbell', 'kettlebell', 'resistance_bands', 'pull_up_bar', 'bench', 'cable_machine', 'smith_machine', 'leg_press', 'bodyweight_only');
CREATE TYPE workout_status AS ENUM ('scheduled', 'in_progress', 'completed', 'skipped');
CREATE TYPE progression_type AS ENUM ('strength', 'endurance', 'flexibility');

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
    fitness_level difficulty_level DEFAULT 'beginner' NOT NULL,
    goals TEXT[] DEFAULT ARRAY[]::TEXT[] NOT NULL,
    preferences JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE NOT NULL
);

CREATE TABLE user_equipment (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    equipment_type equipment_type NOT NULL,
    weight_min DECIMAL(5,2),
    weight_max DECIMAL(5,2),
    weight_increment DECIMAL(5,2),
    quantity INTEGER DEFAULT 1 NOT NULL,
    brand VARCHAR(100),
    model VARCHAR(100),
    purchase_date DATE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT chk_weight_range CHECK (weight_min <= weight_max OR weight_min IS NULL OR weight_max IS NULL),
    CONSTRAINT chk_positive_quantity CHECK (quantity > 0)
);

CREATE TABLE exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    primary_muscle muscle_group NOT NULL,
    secondary_muscles muscle_group[] DEFAULT ARRAY[]::muscle_group[] NOT NULL,
    difficulty_level difficulty_level NOT NULL,
    required_equipment equipment_type[] DEFAULT ARRAY[]::equipment_type[] NOT NULL,
    alternative_equipment equipment_type[] DEFAULT ARRAY[]::equipment_type[] NOT NULL,
    instructions TEXT,
    video_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE workouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    scheduled_for DATE NOT NULL,
    status workout_status DEFAULT 'scheduled' NOT NULL,
    estimated_duration_minutes INTEGER,
    actual_duration_minutes INTEGER,
    calories_burned_estimated INTEGER,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

CREATE TABLE workout_exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_id UUID NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id UUID REFERENCES exercises(id),
    exercise_order INTEGER NOT NULL,
    sets INTEGER NOT NULL,
    reps VARCHAR(50),
    weight DECIMAL(5,2),
    rest_seconds INTEGER DEFAULT 60 NOT NULL,
    notes TEXT,
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    actual_weight_used DECIMAL(5,2),
    actual_reps_achieved VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT chk_positive_sets CHECK (sets > 0),
    CONSTRAINT chk_positive_rest CHECK (rest_seconds >= 0)
);

CREATE TABLE workout_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_id UUID REFERENCES workouts(id) ON DELETE SET NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    perceived_exertion INTEGER,
    enjoyment_score INTEGER,
    pain_level INTEGER,
    fatigue_level INTEGER,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT chk_perceived_exertion_range CHECK (perceived_exertion BETWEEN 1 AND 10 OR perceived_exertion IS NULL),
    CONSTRAINT chk_enjoyment_score_range CHECK (enjoyment_score BETWEEN 1 AND 10 OR enjoyment_score IS NULL),
    CONSTRAINT chk_pain_level_range CHECK (pain_level BETWEEN 0 AND 10 OR pain_level IS NULL),
    CONSTRAINT chk_fatigue_level_range CHECK (fatigue_level BETWEEN 1 AND 10 OR fatigue_level IS NULL)
);

CREATE TABLE user_progression (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exercise_id UUID REFERENCES exercises(id),
    progression_type progression_type NOT NULL,
    metric_value DECIMAL(10,2),
    metric_unit VARCHAR(20),
    achieved_at DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, exercise_id, progression_type, achieved_at)
);

CREATE TABLE ai_workout_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_data JSONB NOT NULL,
    prompt_used TEXT,
    model_used VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used BOOLEAN DEFAULT FALSE NOT NULL
);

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

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_equipment_updated_at BEFORE UPDATE ON user_equipment FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_exercises_updated_at BEFORE UPDATE ON exercises FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workouts_updated_at BEFORE UPDATE ON workouts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workout_exercises_updated_at BEFORE UPDATE ON workout_exercises FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_progression_updated_at BEFORE UPDATE ON user_progression FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ai_workout_plans_updated_at BEFORE UPDATE ON ai_workout_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progression ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_workout_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY user_own_data ON users
    FOR ALL
    USING (id = current_setting('app.current_user_id')::uuid);

CREATE POLICY user_equipment_own ON user_equipment
    FOR ALL
    USING (user_id = current_setting('app.current_user_id')::uuid);

CREATE POLICY exercises_view_all ON exercises
    FOR SELECT
    USING (TRUE);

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

INSERT INTO exercises (name, description, primary_muscle, secondary_muscles, difficulty_level, required_equipment, alternative_equipment, instructions) VALUES
('Push-up', 'Classic bodyweight chest exercise', 'chest', ARRAY['shoulders', 'triceps']::muscle_group[], 'beginner', ARRAY['bodyweight_only']::equipment_type[], ARRAY[]::equipment_type[], '1. Start in plank position with hands shoulder-width apart. 2. Lower body until chest nearly touches floor. 3. Push back up to starting position.'),
('Bodyweight Squat', 'Fundamental lower body exercise', 'legs', ARRAY['glutes', 'core']::muscle_group[], 'beginner', ARRAY['bodyweight_only']::equipment_type[], ARRAY[]::equipment_type[], '1. Stand with feet shoulder-width apart. 2. Lower hips back and down as if sitting in chair. 3. Keep chest up and knees behind toes. 4. Return to standing.'),
('Dumbbell Bench Press', 'Chest press with dumbbells', 'chest', ARRAY['shoulders', 'triceps']::muscle_group[], 'beginner', ARRAY['dumbbells', 'bench']::equipment_type[], ARRAY['barbell']::equipment_type[], '1. Lie on bench with dumbbells at chest level. 2. Press dumbbells upward until arms extended. 3. Lower with control.'),
('Pull-up', 'Upper body vertical pull', 'back', ARRAY['biceps', 'shoulders']::muscle_group[], 'intermediate', ARRAY['pull_up_bar']::equipment_type[], ARRAY['resistance_bands']::equipment_type[], '1. Hang from bar with palms facing away. 2. Pull chest to bar. 3. Lower with control.'),
('Dumbbell Row', 'Back horizontal pull', 'back', ARRAY['biceps', 'core']::muscle_group[], 'beginner', ARRAY['dumbbells', 'bench']::equipment_type[], ARRAY['kettlebell']::equipment_type[], '1. Place one knee and hand on bench. 2. Pull dumbbell to hip. 3. Lower with control.');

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