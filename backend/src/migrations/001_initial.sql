CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE users (
  id UUID PRIMARY KEY,
  display_name VARCHAR(120),
  recovery_secret_hash CHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  total_xp INTEGER NOT NULL DEFAULT 0 CHECK (total_xp >= 0), completed_missions INTEGER NOT NULL DEFAULT 0 CHECK (completed_missions >= 0),
  unlocked_rewards INTEGER NOT NULL DEFAULT 0 CHECK (unlocked_rewards >= 0), state JSONB NOT NULL DEFAULT '{}'::jsonb,
  version BIGINT NOT NULL DEFAULT 0, last_active_at TIMESTAMPTZ NOT NULL DEFAULT now(), created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE mission_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mission_id VARCHAR(80) NOT NULL, status VARCHAR(24) NOT NULL CHECK (status IN ('completed')), completed_at TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(user_id, mission_id)
);
CREATE TABLE user_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_id VARCHAR(120) NOT NULL, is_unlocked BOOLEAN NOT NULL DEFAULT FALSE, unlocked_at TIMESTAMPTZ, UNIQUE(user_id, reward_id)
);
CREATE TABLE revealed_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  letter_id VARCHAR(120) NOT NULL, revealed_at TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(user_id, letter_id)
);
CREATE TABLE user_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_type VARCHAR(80) NOT NULL, activity_reference VARCHAR(120), created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX mission_progress_user_idx ON mission_progress(user_id);
CREATE INDEX user_rewards_user_idx ON user_rewards(user_id);
CREATE INDEX revealed_letters_user_idx ON revealed_letters(user_id);
CREATE INDEX user_activities_user_created_idx ON user_activities(user_id, created_at DESC);
