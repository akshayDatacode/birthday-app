CREATE TABLE user_challenge_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id VARCHAR(60) NOT NULL, challenge_date DATE NOT NULL,
  status VARCHAR(24) NOT NULL CHECK (status IN ('completed')),
  submission_text VARCHAR(500), submission_storage_key VARCHAR(255),
  completed_at TIMESTAMPTZ NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, challenge_id, challenge_date)
);
CREATE INDEX user_challenge_progress_user_date_idx ON user_challenge_progress(user_id, challenge_date DESC);
