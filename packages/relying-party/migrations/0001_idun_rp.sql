CREATE TABLE IF NOT EXISTS idun_rp_flow (
  id text PRIMARY KEY,
  application text NOT NULL,
  binding_hash text NOT NULL,
  state text NOT NULL,
  nonce text NOT NULL,
  verifier text NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS idun_rp_profile (
  id text PRIMARY KEY,
  application text NOT NULL,
  issuer text NOT NULL,
  subject text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (application, issuer, subject)
);
CREATE TABLE IF NOT EXISTS idun_rp_session (
  token_hash text PRIMARY KEY,
  application text NOT NULL,
  profile_id text NOT NULL REFERENCES idun_rp_profile(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  identity_environment text,
  identity_verified_at timestamptz
);
CREATE INDEX IF NOT EXISTS idun_rp_session_expiry_idx ON idun_rp_session(expires_at);
