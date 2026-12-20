# RESOURCIFY Setup & Deployment Guide

## 1. Firebase Configuration
Firebase Firestore and Authentication are provisioned in `firebase-applet-config.json` with hardened rules in `firestore.rules`.

- **Google Sign-In** works out of the box.
- **Email/Password Auth**: To enable email registration, login, and password reset, open the Firebase Console → **Authentication → Sign-in method**, enable **Email/Password**, and save.
- **Initial Admin**: Sign in with a verified account matching the configured admin email (`smkvjand@gmail.com`) or add a document under `admins/{uid}` in Firestore Console.
- **Seed Sample Data**: Once signed in as Admin, open **Admin** → click **Seed Sample Data** to idempotently populate Indian sample organisations, listings, and needs.

## 2. Search Provider Switching
- **Public / Production (`SEARCH_PROVIDER=firestore`)**: Default. Queries Firestore directly with keyword matching, filters, sorting, and pagination. `OPENSEARCH_URL`, `OPENSEARCH_INDEX`, `OPENSEARCH_USERNAME`, and `OPENSEARCH_PASSWORD` are all optional and are not read or validated in this mode.
- **Local OpenSearch (`SEARCH_PROVIDER=opensearch`)**:
  1. Start OpenSearch: `docker compose -f docker/docker-compose.yml up -d`
  2. Set `SEARCH_PROVIDER=opensearch`, `OPENSEARCH_URL`, and `OPENSEARCH_INDEX` in `.env`.
  3. If authentication is enabled on your OpenSearch node, set both `OPENSEARCH_USERNAME` and `OPENSEARCH_PASSWORD` together (omit both when security is disabled locally).
  4. Index resources: `npx tsx scripts/opensearch-index.ts`
  5. Restart the server. OpenSearch configuration or connection errors are surfaced directly without falling back to Firestore.

## 3. Deploying
1. Push the repository to Vercel or your Node host.
2. Set `SEARCH_PROVIDER=firestore` (and optionally `GEMINI_API_KEY` for server-side description drafting).
3. Run `npm run build` and `npm start`.
4. Review and harden `firestore.rules` in Firebase Console before broad public launch.
