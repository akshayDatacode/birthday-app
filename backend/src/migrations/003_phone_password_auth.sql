ALTER TABLE users ALTER COLUMN recovery_secret_hash DROP NOT NULL;
ALTER TABLE users ADD COLUMN phone_number VARCHAR(16);
ALTER TABLE users ADD COLUMN password_hash VARCHAR(180);

ALTER TABLE users ADD CONSTRAINT users_phone_number_format_check
  CHECK (phone_number IS NULL OR phone_number ~ '^[+][1-9][0-9]{7,14}$');
ALTER TABLE users ADD CONSTRAINT users_phone_password_pair_check
  CHECK ((phone_number IS NULL AND password_hash IS NULL) OR (phone_number IS NOT NULL AND password_hash IS NOT NULL));
CREATE UNIQUE INDEX users_phone_number_unique_idx ON users(phone_number) WHERE phone_number IS NOT NULL;
