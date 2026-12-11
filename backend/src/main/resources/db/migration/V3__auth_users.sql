ALTER TABLE app_user RENAME TO users;
ALTER TABLE users ADD COLUMN password_hash VARCHAR(255);
CREATE UNIQUE INDEX uq_users_email_lower ON users (lower(email));
