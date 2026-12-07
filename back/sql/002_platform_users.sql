-- Coaches and admins who logged in through the main website (jungiancoachingschool.com).
-- id = the website's user id (journeys.coach_id stores the same value).
CREATE TABLE IF NOT EXISTS platform_users (
    id TEXT PRIMARY KEY,
    role TEXT NOT NULL CHECK (role IN ('ADMIN', 'COACH')),
    name TEXT,
    email TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    last_login_at TIMESTAMP NOT NULL DEFAULT NOW()
);
