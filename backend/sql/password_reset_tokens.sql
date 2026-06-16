CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  otp_hash VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  used_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_email_created
  ON password_reset_tokens (email, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_email_active
  ON password_reset_tokens (email, expires_at)
  WHERE used_at IS NULL;
