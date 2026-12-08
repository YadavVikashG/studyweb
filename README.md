# Vamica IT Academy

A starter learning dashboard for the 60-day IT career program. The React app includes registration and sign-in, a per-account lesson checklist and streak, and an admin-managed password recovery flow. The Spring Boot API stores accounts and progress in MongoDB Atlas.

## What works

- Register and sign in with email/password; registration can also save a phone number.
- Track lesson completion and study streak separately for each signed-in user in MongoDB.
- Request password recovery using the account's registered email address or phone number.
- Admin-only learner directory and recovery queue. After verifying identity, an admin can generate a random, single-use reset link for a learner; links expire after 30 minutes by default.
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
3. Set `MONGODB_URI` to the Atlas connection string and `JWT_SECRET` to a random secret of at least 32 bytes. On startup, `ADMIN_EMAIL` and `ADMIN_PASSWORD` create a missing admin or promote an existing non-admin account with that email. They do not overwrite the password of an account that is already an admin. The admin password must be at least 12 characters.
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

### Full example: Railway API + Vercel website

The URLs below are examples; replace them with the domains shown in your own Railway and Vercel projects.

Set the Vercel project's **Root Directory** to `frontend`. The included `frontend/vercel.json` rewrites client-side routes such as `/admin` and `/reset-password` to the React app, so refreshing or opening a reset link does not show Vercel's 404 page.

1. **Deploy the API to Railway.** In Railway, create a project from this GitHub repository and add a service for it. Set the service's **Root Directory** to `/backend`. Railway will build the included `backend/Dockerfile`. In the service's **Variables** settings, add:

   ```text
   MONGODB_URI=mongodb+srv://<ATLAS_USER>:<URL_ENCODED_PASSWORD>@<ATLAS_CLUSTER>/vamica?retryWrites=true&w=majority
   JWT_SECRET=<paste-a-new-random-secret-here>
   FRONTEND_URL=https://your-academy.vercel.app
   ADMIN_EMAIL=your-admin-email@example.com
   ADMIN_PASSWORD=<a-unique-password-of-at-least-12-characters>
   ```

   Copy the MongoDB URI from Atlas and substitute your database username, URL-encoded password, and cluster host. Generate a JWT secret on your computer with `openssl rand -base64 48`; paste its output directly into Railway's `JWT_SECRET` variable. Do not put these values in GitHub or Vercel. Railway provides the `PORT` variable automatically. The configured admin email is the username you enter on the sign-in page. If that email is already an admin in MongoDB, changing `ADMIN_PASSWORD` will not reset its existing password.

2. **Allow the API to connect to Atlas.** In Atlas, open **Security → Network Access** and configure access for the backend service's outbound IP according to your hosting provider's current instructions. Keep the database user limited to the academy database.

3. **Get the API's public URL.** In Railway, open the backend service's **Settings → Networking** and generate a public domain. For example, it might look like `https://vamica-api-production.up.railway.app`. This is the API URL; it is different from your Vercel website URL.

4. **Connect Vercel to the API.** In Vercel, open your website project and go to **Settings → Environment Variables**. Add:

   ```text
   Name:  VITE_API_URL
   Value: https://vamica-api-production.up.railway.app
   ```

   Use your actual Railway domain and do not append `/api`. Apply it to **Production**, then redeploy the website. `VITE_API_URL` is included in the public frontend build, so it must contain only the API address—not passwords or secrets.

5. **Set the exact website origin on Railway.** In the Railway service variables, make sure `FRONTEND_URL` is exactly your Vercel site's origin, such as `https://your-academy.vercel.app`—no path and no trailing slash. If you use a custom domain, use that domain instead. Save the variable and redeploy/restart the API.

6. **Try signing in again.** Open the Vercel website and sign in. If the API still cannot be reached, check the Railway deploy/runtime logs, verify that the Railway domain opens, and confirm the Atlas network access and `FRONTEND_URL` values.

## Main API routes

| Method | Route | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/forgot-password` | Public; response does not disclose account existence |
| POST | `/api/auth/reset-password` | Public; requires a valid, unused link |
| GET | `/api/progress` | Signed-in user |
| POST | `/api/progress/{lessonId}/complete` | Signed-in user |
| GET | `/api/admin/users` | Admin; lists learner email addresses |
| POST | `/api/admin/users/{id}/reset-link` | Admin; creates a one-time learner reset link |
| GET | `/api/admin/password-reset-requests` | Admin |
| POST | `/api/admin/password-reset-requests/{id}/link` | Admin |

## Current scope and production notes

The dashboard includes a 60-day guided curriculum with concept notes, code examples, exercises, self-checks, progress tracking and portfolio project guidance. Code examples are educational and are not executed in the browser. Automated quizzes, AI tutoring and email/SMS delivery are not implemented yet. This starter stores the short-lived bearer token in browser local storage. Before production, use HTTPS, add rate limiting and account/contact verification, and move authentication to secure, HttpOnly cookies. Protect the Atlas account with least-privilege access and configure backups.
