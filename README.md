# Mate

Mate is a student platform with a React/Vite frontend, Asgardeo sign-in, and a Ballerina API backed by PostgreSQL. Files use Supabase Storage; Gemini requests go through the backend.

## Run locally

Requires Node.js 22 and Ballerina 2201.14.2. Python 3.11+ is optional for provider checks.

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local` and set the Asgardeo client ID, organization URL, redirect URLs, and backend URL.
3. Copy `backend/Config.toml.example` to `backend/Config.toml` and set the database, Asgardeo, storage, and Gemini values. Keep this file private.
4. On a new database, execute `backend/schema.sql`. It creates eight application tables, indexes, and enables row-level security. The backend database role needs access; no direct browser database policies are required.
5. Create a **public** Supabase bucket named `materials`. The backend accepts modern `sb_secret_` keys and legacy service-role JWTs.
6. Register `http://localhost:3000` as an allowed origin and sign-in/sign-out redirect in Asgardeo. Include the profile claims and application roles described in the implementation plan.
7. Start the API from `backend/` with `bal run` (port 8080).
8. Start the frontend from the repository root with `npm run dev` (port 3000).

Gemini keys belong only in the backend configuration. `geminiModel` is configurable; its default is `gemini-3.6-flash`. The previous model was retired according to [Google's model lifecycle documentation](https://ai.google.dev/gemini-api/docs/deprecations).

## Checks

```sh
npm run typecheck
npm test
npm run build
bal test --offline backend
bal build --offline backend
python3 scripts/check_connections.py
```

Backend tests use `backend/tests/Config.toml` and a mocked database. They do not use production credentials or modify live records. They bind port 8080, so stop a running backend before running them.

The provider checker reads `backend/Config.toml`, validates discovery/model metadata, generates an unused signed upload URL, and checks PostgreSQL columns and row-level security. It prints no credentials or application row data and uploads no files.

## Verification through phase 9

Reviewed on November 28, 2026 against the supplied **Mate → WSO2-First Stack** implementation plan.

| Phase | Result |
| --- | --- |
| 1 — Scaffolding | Backend package, dependency lock, configuration examples, frontend environment configuration, and secret exclusions are present. |
| 2 — Schema | All eight tables were absent in the configured database. Applied the existing schema, then verified expected columns and row-level security on all eight tables through PostgreSQL. |
| 3 — Backend/auth | Fixed compilation errors, PostgreSQL client initialization, JWT claim extraction, strict Bearer handling, and current-role synchronization. Issuer and JWKS match live Asgardeo discovery. |
| 4 — DB helpers | Helpers compile against the installed PostgreSQL driver. Profile interests now persist on updates. Existing analytics placeholders are listed below. |
| 5 — API endpoints | All 42 catalogued routes are present. Ownership/admin checks and unauthenticated HTTP boundaries pass. Material votes award karma once per voter; saved toggles are atomic; missing answers cannot fulfill questions. |
| 6 — Gemini proxy | All five AI features call the backend. The configured model is accessible. HTTP errors and empty model responses surface as failures; no backend secrets appear in the built frontend. |
| 7 — Storage | Verified the live public bucket and signed upload URL generation. Corrected modern key authentication, filename handling, unique paths, deletion API format, and upstream status checks. Frontend tests verify rejected uploads do not create material records. |
| 8 — Asgardeo frontend | Added AuthProvider, hosted sign-in, profile setup including interests, session cleanup, profile-error handling, and logout. Removed client admin seeding and Gemini key injection. |
| 9 — API client refactor | All seven service modules use the authenticated API client. Database fields map to UI types; scalar return contracts are preserved. Feed/Q&A poll with cleanup and refresh after actions. Study Buddy sends conversation history through the backend. |

**Passing:** TypeScript check, production frontend build, 18 frontend API regression tests, 8 backend tests, backend executable build, and live provider/schema checks. The browser asset scan found no database password, Supabase secret key, or Gemini key.

**Still requires a signed-in browser smoke test:** OAuth login/logout and redirects, first-time profile creation, complete file upload/download, authenticated CRUD, AI generation, and admin moderation. Browser automation was unavailable during this review, so these are not claimed as end-to-end verified.

**Existing plan limitations:** Study streak/follower analytics use placeholders, achievement thresholds are heuristic, and answer bounty settlement is not implemented. These are not covered by the API refactor tests. The build also reports large chunks and a dependency JAR conflict warning; npm reports 25 dependency audit findings. Dependency/security upgrades need a separate review.

Phase 10's removal of the unused Firebase/Gemini packages and Firebase configuration files remains outstanding. Choreo deployment is phase 11. Runtime application services no longer import either SDK.
