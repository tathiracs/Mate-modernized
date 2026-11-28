-- ============================================================
-- NEURONOTES / MATE POSTGRESQL SCHEMA
-- Run this in Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id                 TEXT PRIMARY KEY,           -- Asgardeo sub
    name               TEXT NOT NULL,
    email              TEXT UNIQUE,
    karma              INTEGER NOT NULL DEFAULT 0,
    badges             TEXT[] NOT NULL DEFAULT '{}',
    role               TEXT NOT NULL DEFAULT 'student',  -- 'student' | 'admin'
    university         TEXT,
    school             TEXT,
    major              TEXT,
    year               TEXT,
    grade              TEXT,
    interests          TEXT[] DEFAULT '{}',
    saved_material_ids TEXT[] DEFAULT '{}',
    joined_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_karma ON users (karma DESC);
CREATE INDEX IF NOT EXISTS idx_users_university ON users (university);

-- 2. MATERIALS
CREATE TABLE IF NOT EXISTS materials (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title             TEXT NOT NULL,
    subject           TEXT NOT NULL,
    description       TEXT,
    tags              TEXT[] DEFAULT '{}',

    -- Author (denormalized for fast reads)
    author_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_name       TEXT NOT NULL,
    author_university TEXT,
    author_role       TEXT NOT NULL DEFAULT 'student',

    -- File data
    file_type         TEXT NOT NULL,
    download_url      TEXT NOT NULL,
    storage_path      TEXT NOT NULL,

    -- Metrics
    upvotes           INTEGER NOT NULL DEFAULT 0,
    views             INTEGER NOT NULL DEFAULT 0,
    downloads         INTEGER NOT NULL DEFAULT 0,
    rating            REAL DEFAULT 0,
    rating_count      INTEGER NOT NULL DEFAULT 0,

    -- Content
    extracted_content TEXT,
    content           TEXT DEFAULT 'AI Analysis pending...',

    -- Tracking
    upvoted_by        TEXT[] DEFAULT '{}',
    upload_date       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_materials_created ON materials (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_materials_author ON materials (author_id);
CREATE INDEX IF NOT EXISTS idx_materials_subject ON materials (subject);

-- 3. MATERIAL RATINGS
CREATE TABLE IF NOT EXISTS material_ratings (
    material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
    user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    value       INTEGER NOT NULL CHECK (value BETWEEN 1 AND 5),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (material_id, user_id)
);

-- 4. QUESTIONS
CREATE TABLE IF NOT EXISTS questions (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title             TEXT NOT NULL,
    subject           TEXT NOT NULL,
    description       TEXT,
    bounty            INTEGER NOT NULL DEFAULT 0,
    type              TEXT NOT NULL DEFAULT 'question',  -- 'material' | 'question'

    -- Author (denormalized)
    author_id         TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_name       TEXT NOT NULL,
    author_university TEXT,
    author_role       TEXT NOT NULL DEFAULT 'student',

    status            TEXT NOT NULL DEFAULT 'open',       -- 'open' | 'fulfilled'
    answer_count      INTEGER NOT NULL DEFAULT 0,
    views             INTEGER NOT NULL DEFAULT 0,

    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_questions_created ON questions (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_questions_author ON questions (author_id);

-- 5. ANSWERS
CREATE TABLE IF NOT EXISTS answers (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    content     TEXT NOT NULL,
    type        TEXT NOT NULL DEFAULT 'text',
    file_url    TEXT,

    -- Author (denormalized)
    author_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_name TEXT NOT NULL,
    author_role TEXT NOT NULL DEFAULT 'student',

    upvotes     INTEGER NOT NULL DEFAULT 0,
    is_accepted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_answers_question ON answers (question_id);
CREATE INDEX IF NOT EXISTS idx_answers_author ON answers (author_id);

-- 6. REPORTS
CREATE TABLE IF NOT EXISTS reports (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_id            TEXT NOT NULL,
    target_type          TEXT NOT NULL,
    target_content       TEXT,

    reported_author_id   TEXT NOT NULL,
    reported_author_name TEXT NOT NULL,

    reporter_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reporter_name        TEXT NOT NULL,

    reason               TEXT NOT NULL,
    description          TEXT,
    status               TEXT NOT NULL DEFAULT 'pending',
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_status ON reports (status);

-- 7. ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS activity_logs (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type       TEXT NOT NULL,
    title      TEXT NOT NULL,
    details    TEXT,
    related_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_logs (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_related ON activity_logs (user_id, related_id);

-- 8. GROUPS
CREATE TABLE IF NOT EXISTS groups (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name         TEXT NOT NULL,
    description  TEXT,
    member_count INTEGER NOT NULL DEFAULT 0,
    is_private   BOOLEAN NOT NULL DEFAULT FALSE,
    theme_color  TEXT DEFAULT '#0052FF',
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Database access is owned by Ballerina. Asgardeo tokens are not Supabase JWTs.
-- Deny direct anon/authenticated table access; the backend database role and
-- service-role key bypass RLS. No public client policies are needed.
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
