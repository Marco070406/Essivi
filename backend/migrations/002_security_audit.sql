-- Create Login Attempts table for audit and security
CREATE TABLE IF NOT EXISTS login_attempts (
    id SERIAL PRIMARY KEY,
    ip_address VARCHAR(50) NOT NULL,
    email_or_phone VARCHAR(100),
    attempt_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    success BOOLEAN DEFAULT FALSE,
    user_agent TEXT
);

-- Index for fast lookup on recent attempts
CREATE INDEX idx_login_attempts_ip_time ON login_attempts(ip_address, attempt_time);
CREATE INDEX idx_login_attempts_email_time ON login_attempts(email_or_phone, attempt_time);
