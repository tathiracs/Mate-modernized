# Mate

Mate is a student platform with a React/Vite frontend, Asgardeo sign-in, and a Ballerina API backed by PostgreSQL. Files use Supabase Storage; Gemini requests go through the backend.

## Run locally

Requires Node.js 22 and Ballerina 2201.14.2. Python 3.11+ is optional for provider checks.

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local` and set the Asgardeo client ID, organization URL, redirect URLs, and backend URL.
3. Copy `backend/Config.toml.example` to `backend/Config.toml` and set the database, Asgardeo, storage, and Gemini values. Keep this file private.
4. On a new database, execute `backend/schema.sql`. It creates eight application tables, indexes, and enables row-level security. The backend database role needs access; no direct browser database policies are required.
5. Create a **public** Supabase bucket named `materials`. The backend accepts modern `sb_secret_` keys and legacy service-role JWTs.
6. Register `http://localhost:3000` as an allowed origin and sign-in/sign-out redirect in Asgardeo. In the application's **Protocol → Access Token** settings, choose **JWT** as the token type. If you change this setting while signed in, sign out and back in to get a fresh token. Include the profile claims and application roles described in the implementation plan.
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

Phase 10 removed the unused Firebase and browser Gemini SDKs and the legacy Firebase configuration. Choreo deployment is Phase 11.

## Deploy to Choreo

1. Push the deployment preparation commit to GitHub. In Choreo, create a Ballerina **Service** from `main` with `backend/` as its component directory. The source descriptor exposes the REST service at `/api` on port `8080`. Use `/api/health` for a health probe that connects directly to the backend.
2. Set the backend's runtime configurables from `backend/Config.toml.example` using Choreo's configuration UI. Store the database password, Supabase secret key, and Gemini key as secrets. Set `browserOrigins` to the exact hosted frontend origins. If you don't have the web app URL yet, update this setting after Choreo assigns it.
3. Configure Asgardeo as the API's external identity provider. Enable OAuth2 on protected operations and ensure the original Asgardeo bearer token reaches Ballerina in `Authorization`. Ballerina validates the token against the Asgardeo issuer and audience. In Development, verify that the gateway maps the endpoint's `/health` and `/users/me` paths to the service and handles CORS preflight for the web app origin and `Authorization` header.
4. Create a **Web Application** from the repo root on `main`. Use the React preset, Node.js 22, build command `npm run build`, and output directory `dist`. Turn off Choreo's managed web authentication so Mate's Asgardeo flow handles sign-in.
5. Mount `config.js` in the hosted web root so it is served at `/config.js`. Use the public settings below. `apiRootUrl` should be the endpoint URL whose `/health` path reaches Ballerina's `/api/health`. Use the public Asgardeo SPA client ID and org URL.

   ```js
   window.mateConfig = {
       apiRootUrl: 'https://your-gateway.example/mate/v1',
       asgardeoClientId: 'your-spa-client-id',
       asgardeoBaseUrl: 'https://api.asgardeo.io/t/your-org',
   };
   ```

6. Add the web app origin to Asgardeo's allowed origins and sign-in/sign-out redirects. The defaults use the current web origin. If you register a different redirect URL, set `signInRedirectUrl` or `signOutRedirectUrl` in the mounted file. Update the backend origin list and redeploy as needed.
7. Check the deployed config file, API health, unauthenticated rejection on `/users/me`, and the signed-in browser flow in Development before promotion.

See the [Choreo SPA deployment guide](https://wso2.com/engineering-platform/developer-platform/docs/develop-components/develop-web-applications/build-and-deploy-a-single-page-web-application/) and the [external Asgardeo IdP guide](https://com-migration.wso2.com/choreo/docs/platform-engineer/api-management/consumer-idps/configure-asgardeo-as-an-external-idp/).
