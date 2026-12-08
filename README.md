# Vamica IT Academy

A starter learning dashboard for the 60-day IT career program. The React app includes registration and sign-in, a per-account lesson checklist and streak, and an admin-managed password recovery flow. The Spring Boot API stores accounts and progress in MongoDB Atlas.

## What works

- Register and sign in with email/password; registration can also save a phone number.
- Track lesson completion and study streak separately for each signed-in user in MongoDB.
- Request password recovery using the account's registered email address or phone number.
- Admin-only recovery queue. An admin can generate a random, single-use link that expires after 30 minutes by default.
- Passwords are BCrypt-hashed. Reset tokens are stored as SHA-256 hashes, not as usable links.
- Reset requests use a generic response so the login page does not reveal whether an account exists.

The admin must independently verify a learner's identity, then copy the generated link and manually send it to the registered email address or phone number by email or SMS. This starter does not send messages automatically. Never share links in public channels.

## Requirements

- Java 17 or newer and Maven
- Node.js 20 or newer and npm
- A MongoDB Atlas cluster and database user

## Configure MongoDB and the API

1. In MongoDB Atlas, create a database and user, and allow-list the IP address that will run the backend.
2. Copy `backend/.env.example` to `backend/.env`. Replace the MongoDB URI, admin credentials, and JWT secret. Keep values unquoted and do not commit this file; it is ignored by Git.
3. Set `MONGODB_URI` to the Atlas connection string and `JWT_SECRET` to a random secret of at least 32 bytes. `ADMIN_EMAIL` and `ADMIN_PASSWORD` create the initial admin account on first startup; the admin password must be at least 12 characters.
4. Start the API from the `backend` directory:

   ```sh
   cd backend
   mvn spring-boot:run
   ```

The backend loads `backend/.env` automatically when started from that directory. `MONGODB_URI` and `JWT_SECRET` are required. The API listens on port 8080 by default. Configure `FRONTEND_URL` if the frontend is hosted on another origin. To generate a random local JWT secret, use `openssl rand -base64 48`.

## Start the frontend

In another terminal:

```sh
cd frontend
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). The Vite development server proxies `/api` requests to the local backend on port 8080, including when the page is opened through a forwarded development URL. If the API is hosted elsewhere, set `VITE_API_URL` before starting Vite.

## Deploy the frontend on Vercel

Vercel hosts the React frontend; it does not run this Spring Boot API. Deploy the backend separately to a Java-capable host, configure its MongoDB/JWT settings there, and set its `FRONTEND_URL` to the exact public Vercel site origin (for example, `https://your-site.vercel.app`).

In the Vercel project settings, add `VITE_API_URL` with the backend's public base URL (for example, `https://your-api.example.com`, without an `/api` suffix), then redeploy so the value is included in the frontend build. If you change the Vercel domain, update the backend's `FRONTEND_URL` and restart/redeploy the backend. Vercel preview deployments need their own permitted origin if you want to test them.

Keep `MONGODB_URI`, `JWT_SECRET`, and admin credentials only in the backend host's private environment settings. Never put them in Vercel `VITE_` variables or commit them to Git.

## Main API routes

| Method | Route | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/forgot-password` | Public; response does not disclose account existence |
| POST | `/api/auth/reset-password` | Public; requires a valid, unused link |
| GET | `/api/progress` | Signed-in user |
| POST | `/api/progress/{lessonId}/complete` | Signed-in user |
| GET | `/api/admin/password-reset-requests` | Admin |
| POST | `/api/admin/password-reset-requests/{id}/link` | Admin |

## Current scope and production notes

The dashboard includes a 60-day guided curriculum with concept notes, code examples, exercises, self-checks, progress tracking and portfolio project guidance. Code examples are educational and are not executed in the browser. Automated quizzes, AI tutoring and email/SMS delivery are not implemented yet. This starter stores the short-lived bearer token in browser local storage. Before production, use HTTPS, add rate limiting and account/contact verification, and move authentication to secure, HttpOnly cookies. Protect the Atlas account with least-privilege access and configure backups.
