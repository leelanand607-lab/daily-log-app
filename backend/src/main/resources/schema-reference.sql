-- Reference PostgreSQL schema (Supabase-compatible)
-- Note: Hibernate ddl-auto=update creates these automatically if absent.

CREATE TABLE IF NOT EXISTS users (
    uid SERIAL PRIMARY KEY,
    uname VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    pwd VARCHAR(255),
    auth_provider VARCHAR(20) NOT NULL CHECK (auth_provider IN ('LOCAL', 'GOOGLE')),
    google_sub VARCHAR(255) UNIQUE
);

CREATE TABLE IF NOT EXISTS log_type (
    log_type_id SERIAL PRIMARY KEY,
    uid INTEGER NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
    description VARCHAR(120) NOT NULL,
    data_type VARCHAR(20) NOT NULL CHECK (data_type IN ('BOOLEAN', 'TEXT', 'NUMBER', 'DURATION', 'TIME')),
    is_default BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS daily_plan (
    plan_id SERIAL PRIMARY KEY,
    uid INTEGER NOT NULL REFERENCES users(uid) ON DELETE CASCADE,
    log_type_id INTEGER NOT NULL REFERENCES log_type(log_type_id) ON DELETE CASCADE,
    plan_date DATE NOT NULL,
    CONSTRAINT uq_daily_plan_user_type_date UNIQUE (uid, log_type_id, plan_date)
);

CREATE TABLE IF NOT EXISTS log_items (
    log_id SERIAL PRIMARY KEY,
    log_type_id INTEGER NOT NULL REFERENCES log_type(log_type_id) ON DELETE CASCADE,
    "value" TEXT,
    "time" TIMESTAMPTZ NOT NULL,
    uid INTEGER NOT NULL REFERENCES users(uid) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_log_type_uid ON log_type(uid);
CREATE INDEX IF NOT EXISTS idx_daily_plan_uid_date ON daily_plan(uid, plan_date);
CREATE INDEX IF NOT EXISTS idx_log_items_uid_time ON log_items(uid, "time" DESC);
