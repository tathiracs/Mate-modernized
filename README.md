# Mate

Mate is a student platform for sharing course materials, asking questions, and turning notes into study aids. I co-developed the original version, which used Firebase for authentication, the database, and file storage.

For this modernization, I replaced Firebase Authentication with WSO2 Identity Platform (Asgardeo), Cloud Firestore with PostgreSQL, and Firebase Storage with Supabase Storage. I also built a Ballerina REST API that validates access tokens before serving protected routes. I tested first-time profile setup, sign-out, and signing back in with the same account using the live identity service.

## What you can do

- Upload, browse, save, and download study materials.
- Post questions, reply with answers, and accept a solution.
- Chat with your notes in Study Buddy, generate flashcards and concept maps, or use AI search.
- Build a student profile, earn Spark Points, and browse the leaderboard.

## How it works

| Component | Role |
| --- | --- |
| React, TypeScript, and Vite | Browser app |
| Ballerina | REST API, token validation, and Gemini proxy |
| Asgardeo | Sign-in and user identity |
| Supabase | PostgreSQL database and file storage |
| Gemini | AI study features |

The frontend sends the signed-in user's Asgardeo token to the API. The API validates it, reads and writes PostgreSQL, and issues signed URLs so the browser can upload files directly to Supabase Storage.

## Run locally

You'll need Node.js 22, Ballerina 2201.14.2, an Asgardeo organization, a Supabase project, and a Gemini API key.

```sh
npm ci
cp .env.example .env.local
cp backend/Config.toml.example backend/Config.toml
```

1. **Asgardeo.** Register a single-page application. Allow `http://localhost:3000` as an origin and register it as the sign-in and sign-out redirect. Set the access token type to **JWT** under **Protocol → Access Token**. Create an application user in the same organization if you don't have one. For moderation, the backend expects an `admin` entry in the access token's `application_roles` claim.
2. **Supabase.** Run [the schema](backend/schema.sql) on your project database and create a public Storage bucket named `materials`. Files uploaded to this bucket can be read by anyone with their download URL.
3. **Configuration.** Fill in `.env.local` using the Asgardeo SPA client ID and organization URL. Fill in `backend/Config.toml` using [the backend template](backend/Config.toml.example). Keep the database password, Supabase secret key, and Gemini key in the backend configuration. Only public settings belong in the frontend.

Start the API and frontend in separate terminals.

| Terminal | Command from the repo root | URL |
| --- | --- | --- |
| Backend | `cd backend && bal run` | [API health check](http://localhost:8080/api/health) |
| Frontend | `npm run dev` | [localhost:3000](http://localhost:3000) |

Open the frontend, select **Continue with Asgardeo**, and complete your academic profile on first sign-in.

## Checks

```sh
npm run typecheck
npm test
npm run build
bal test --offline backend
bal build --offline backend
```

Backend tests use a mocked database and bind to port 8080. Stop the local API before running them. With Python 3.11+ and configured provider credentials, run `python3 scripts/check_connections.py` to check Asgardeo, PostgreSQL, Supabase Storage, and Gemini.

## Deployment

The Choreo configuration is included. A hosted deployment is pending.

- **API.** Create a Ballerina Service from `backend/`. The [component descriptor](backend/.choreo/component.yaml) defines the API on port 8080. Set the backend configuration and secrets in Choreo, and add the hosted frontend origin to `browserOrigins`. Configure Asgardeo for the gateway's protected routes and forward the original bearer token to Ballerina in the `Authorization` header.
- **Frontend.** Create a React web app from the repository root using Node.js 22, `npm run build`, and the `dist` output directory. Use Mate's Asgardeo flow with Choreo's managed web authentication off. Register the hosted origin and redirects in Asgardeo.
- **Runtime settings.** Mount a public `/config.js` based on [the frontend config file](public/config.js). Set `window.mateConfig.apiRootUrl` to the gateway endpoint whose `/health` route reaches Ballerina's `/api/health`. Set `asgardeoClientId` and `asgardeoBaseUrl` on the same object. The optional `signInRedirectUrl` and `signOutRedirectUrl` default to the web app origin when no build-time redirect is configured.

Before promoting a deployment, check API health, sign in through the hosted frontend, and try an upload and an AI request.
