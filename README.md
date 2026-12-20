# RESOURCIFY

**Nothing useful should go to waste.**

RESOURCIFY is a community resource redistribution platform built for India. It connects schools, colleges, NGOs, small businesses, charities, and community organisations so surplus resources—textbooks, laptops, furniture, lab equipment, sports gear, and event materials—get discovered, matched, requested, transferred, and tracked instead of sitting unused.

---

## Features

- **Landing & Public Discovery** — Browse available surplus listings by keyword, category, city, condition, availability, and sort order in grid or list view.
- **Resource Sharing & Needs** — Publish surplus resource listings (with optional server-side description drafting and local template fallback) or post institutional resource needs.
- **Smart Matching** — Automatically pairs posted surplus listings with open organisational needs.
- **Requests & Handover Tracking** — Submit direct requests for specific quantities, approve/reject/cancel requests, and track scheduled transfers with handover codes.
- **Impact Overview** — View redistribution summaries across organisations, categories, and completed transfers.
- **Authentication & Organisation Profiles** — Sign in with Google or Email/Password, manage organisation profiles, notification preferences, roles, and saved bookmarks.
- **Admin Console** — Verify organisations, moderate listings, review reports, and idempotently seed Indian sample data.
- **Dual Search Architecture** — Runs on **Firestore** by default for zero-infra cloud deployment, with an optional **OpenSearch** provider for local development via Docker Compose.
- **Light & Dark Mode** — Built-in theme toggle persisted per browser.

---

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend / Dev Server:** Express (`server.ts`) with Vite middleware in development
- **Database & Auth:** Firebase Firestore & Firebase Authentication (with hardened `firestore.rules`)
- **Validation:** Zod
- **Optional Local Search:** Amazon OpenSearch (Docker Compose)
- **Optional Description Drafting:** Server-side `@google/genai` (falls back cleanly to a local template when no key is set)

---

## Project Structure

```text
.
├── docker/
│   └── docker-compose.yml        # Optional local OpenSearch container
├── lib/
│   └── env/
│       └── searchConfig.ts       # Conditional SEARCH_PROVIDER / OpenSearch env validation
├── scripts/
│   └── opensearch-index.ts       # Creates index mapping and bulk-indexes sample resources
├── src/
│   ├── components/
│   │   ├── ui/                   # Reusable navigation and UI primitives
│   │   ├── views/                # App views (Landing, Auth, Dashboard, Discover, etc.)
│   │   └── ErrorBoundary.tsx
│   ├── data/
│   │   └── resourcifySeed.ts     # Sample Indian organisations, resources, and needs
│   ├── lib/
│   │   ├── firebase/             # Firebase client init (VITE_FIREBASE_* or local config)
│   │   ├── search/               # Dual search client and matching engine
│   │   ├── services/             # Firestore CRUD service layer
│   │   └── validation/           # Zod schemas and constants
│   ├── types/                    # Domain and virtual module TypeScript definitions
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example                  # Environment variable template (no secrets)
├── firebase-blueprint.json       # Firestore data model blueprint
├── firestore.rules               # Firestore security rules
├── server.ts                     # Express server (/api/search, /api/config/*, /api/generate-description)
├── SETUP.md                      # Quick deployment & setup notes
└── vite.config.ts                # Vite build config + optional firebase-applet-config loader
```

---

## Getting Started Locally

### Prerequisites

- Node.js 22+ (or Bun 1.4+)
- A Firebase project with Firestore and Authentication enabled
- *(Optional)* Docker Desktop if you want to run OpenSearch locally

### 1. Install Dependencies

```bash
npm install
# or
bun install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in only the values you need:

```bash
cp .env.example .env
```

For external/local runs without `firebase-applet-config.json`, set the `VITE_FIREBASE_*` variables listed below.

### 3. Run the App

```bash
npm run dev
```

The app and Express API server start on `http://localhost:3000`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Express + Vite dev server (`tsx server.ts`) |
| `npm run build` | Build production frontend into `dist/` (`vite build`) |
| `npm start` | Start production Express server (`node server.ts`) |
| `npm run lint` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run preview` | Preview the built `dist/` bundle statically |
| `npx eslint firestore.rules` | Lint Firestore security rules |

---

## Environment Variables

Do **not** commit `.env` files or real credentials to Git. `.gitignore` already excludes `.env*` (except `.env.example`), `.aistudio/`, and `firebase-applet-config.json`.

### Core & Search Mode

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `SEARCH_PROVIDER` | No | `firestore` | `firestore` for cloud/production, or `opensearch` for local Docker search |
| `APP_URL` | No | `http://localhost:3000` | Base URL for self-referential links |
| `GEMINI_API_KEY` | No | — | Server-side key for listing description drafting; uses a local template if omitted |

### Firebase Web Config (for Vercel / external builds)

Required when `firebase-applet-config.json` is not present on disk (not needed inside AI Studio, where the local file is loaded automatically via `virtual:firebase-applet-config`):

| Variable | Description |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web app `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | Firebase `appId` |
| `VITE_FIREBASE_DATABASE_ID` | Named Firestore database ID (optional for the `(default)` database) |

### Local OpenSearch (optional)

Ignored and **not validated** when `SEARCH_PROVIDER=firestore`. Only read when `SEARCH_PROVIDER=opensearch`:

| Variable | Required when `opensearch` | Description |
| --- | --- | --- |
| `OPENSEARCH_URL` | Yes | Valid `http://` or `https://` URL (e.g. `http://localhost:9200`) |
| `OPENSEARCH_INDEX` | Yes | Lowercase index name (e.g. `resourcify-resources`) |
| `OPENSEARCH_USERNAME` | Pair with password | Omit **both** when security is disabled locally; set **both** if auth is enabled |
| `OPENSEARCH_PASSWORD` | Pair with username | Must be provided together with `OPENSEARCH_USERNAME` |
| `VITE_SEARCH_PROVIDER` | No | Optional client flag (`opensearch`) to disallow static Firestore mode even on HTTP `404` |

---

## Search Providers

### Firestore Mode (Default / Production)

- Uses `SEARCH_PROVIDER=firestore` (or leave unset).
- Searches, filters, sorts, and paginates Firestore-backed resource listings.
- Requires no OpenSearch server or OpenSearch environment variables.
- Works both with the Express server (`server.ts`) and on static deployments (e.g. Vercel static `dist/`) where `/api/search` is not mounted.

### OpenSearch Mode (Local Development)

1. Start OpenSearch with Docker Compose:
   ```bash
   docker compose -f docker/docker-compose.yml up -d
   ```
2. Set in `.env`:
   ```env
   SEARCH_PROVIDER="opensearch"
   OPENSEARCH_URL="http://localhost:9200"
   OPENSEARCH_INDEX="resourcify-resources"
   ```
   *(If authentication is enabled on your OpenSearch instance, set both `OPENSEARCH_USERNAME` and `OPENSEARCH_PASSWORD` together.)*
3. Create the index and load sample resource documents:
   ```bash
   npx tsx scripts/opensearch-index.ts
   ```
4. Restart the server (`npm run dev`). Configuration and connection errors are surfaced directly in the Discover UI rather than falling back to Firestore.

---

## Firebase Setup

1. **Google Sign-In:** Enabled via Firebase Authentication (`GoogleAuthProvider`).
2. **Email/Password Sign-In:** In Firebase Console → **Authentication → Sign-in method**, enable **Email/Password** and save.
3. **Authorized Domains:** Add your local and deployed domains (e.g. `your-app.vercel.app`) under **Authentication → Settings → Authorized domains**.
4. **Security Rules:** Rules live in `firestore.rules` and can be checked with `npx eslint firestore.rules`.
5. **Sample Data:** Sign in as an admin account (`admins/{uid}` or the configured verified admin email), open **Admin**, and click **Seed Sample Data**.

---

## Deploying to Vercel

1. Push this repository to GitHub (keep `.env*` and `firebase-applet-config.json` gitignored).
2. Import the repository in **Vercel** with:
   - **Build Command:** `bun run build` (or `npm run build`)
   - **Output Directory:** `dist`
3. In **Vercel → Project Settings → Environment Variables**, add:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_DATABASE_ID` *(if using a named Firestore database)*
   - Leave all `OPENSEARCH_*` variables unset for Firestore mode.
4. Add your Vercel domain to **Firebase Console → Authentication → Settings → Authorized domains**.
5. Deploy (or **Redeploy** after adding environment variables).

> **Note:** On static Vercel deployments without a Node Express server, search runs directly against Firestore, and listing description drafting falls back cleanly to the built-in local template.

---

## Security Notes

- Private server variables (`GEMINI_API_KEY`, `OPENSEARCH_USERNAME`, `OPENSEARCH_PASSWORD`) are only read on the server (`server.ts` / `lib/env/searchConfig.ts`) and never exposed to frontend bundles.
- Firebase web config values (`VITE_FIREBASE_*`) are public client identifiers—protect data access using **Firestore Security Rules** (`firestore.rules`) and consider restricting your Firebase browser API key to your allowed HTTP referrer domains in Google Cloud Console.
- If a Firebase config file was committed to GitHub earlier and triggered a secret-scanning alert, remove it from tracking with `git rm --cached firebase-applet-config.json` and commit the change.

---

## License

Apache-2.0
