<<<<<<< HEAD
# StudyLog

A personal blogging platform for publishing study material. Built with the MERN stack.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Rich Text Editor | React Quill (Quill.js) |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas |
| Auth | JWT Bearer token + bcrypt |
| HTML Sanitisation | sanitize-html (server) + DOMPurify (client) |

---

## Project Structure

```
studylog/
  server/           Node.js + Express API
  client/           React + Vite frontend
  README.md
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- A MongoDB Atlas account (free M0 tier works)

### 1. Clone and install

```bash
# Server
cd server
cp .env.example .env
# Fill in your values in .env
npm install

# Client
cd ../client
npm install
```

### 2. Configure environment

Edit `server/.env`:

```
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/studylog
# Optional if your network DNS rejects MongoDB Atlas SRV lookups:
# DNS_SERVERS=1.1.1.1,8.8.8.8
JWT_SECRET=replace_with_long_random_string
JWT_EXPIRES_IN=7d
PORT=5000
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@studylog.com
ADMIN_PASSWORD=choose_a_strong_admin_password
NODE_ENV=development
```

### 3. Seed the database

```bash
cd server
npm run seed
```

This creates the admin account, 7 subject categories, and 6 sample published posts.

If `npm run seed` reports `querySrv ECONNREFUSED` for an Atlas `mongodb+srv://`
URI, set `DNS_SERVERS=1.1.1.1,8.8.8.8` in `server/.env` and retry. This
overrides only the DNS lookups made by the Node.js process.

### 4. Run locally

```bash
# Terminal 1 - backend
cd server
npm run dev

# Terminal 2 - frontend
cd client
npm run dev
```

Open http://localhost:5173

Admin panel: http://localhost:5173/admin/login

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `MONGO_URI` | Yes | MongoDB connection string |
| `DNS_SERVERS` | No | Comma-separated DNS resolvers for Atlas SRV lookups, e.g. `1.1.1.1,8.8.8.8` |
| `JWT_SECRET` | Yes | Long random string for signing tokens |
| `JWT_EXPIRES_IN` | Yes | Token expiry, e.g. `7d` |
| `PORT` | No | Server port (default 5000) |
| `CLIENT_URL` | Yes | Frontend URL for CORS |
| `ADMIN_EMAIL` | Yes | Admin login email |
| `ADMIN_PASSWORD` | Yes | Admin login password (min 8 chars) |
| `NODE_ENV` | No | `development` or `production` |

Client build environment variable:

| Variable | Required in Production | Description |
|---|---|---|
| `VITE_API_URL` | Yes | Deployed API origin, for example `https://studylog-api.onrender.com` (no `/api` suffix) |

---

## Deployment

Recommended hosting:

| Part | Service |
|---|---|
| Database | MongoDB Atlas |
| API server | Render Web Service |
| React frontend | Vercel |

### 1. Prepare Repository

Push the `studylog` folder to a private or public GitHub repository. Do not
commit `server/.env`; production secrets are configured in Render instead.

### 2. Configure MongoDB Atlas

1. Keep the Atlas database user and obtain the `mongodb+srv://.../studylog`
   connection string.
2. After creating the Render service below, open its **Connect > Outbound**
   panel and copy its outbound IP ranges.
3. In Atlas **Database & Network Access > IP Access List**, add those Render
   outbound ranges.

For a quick test, Atlas can allow `0.0.0.0/0`, but that permits connections
from anywhere and should only be used with a strong database password.

### 3. Deploy Backend to Render

Create **New > Web Service** from the GitHub repository:

| Render Setting | Value |
|---|---|
| Root Directory | `server` |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |

Add these Render environment variables:

```env
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/studylog
JWT_SECRET=<long-random-secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=https://<your-vercel-domain>
ADMIN_EMAIL=<admin-email>
ADMIN_PASSWORD=<strong-admin-password>
NODE_ENV=production
```

Do not set `PORT`; Render supplies it automatically. `DNS_SERVERS` is normally
not needed in Render and was added only as a local DNS workaround.

Once Render deploys, verify:

```text
https://<your-render-domain>/api/health
```

Expected response: `{"status":"ok"}`.

### 4. Deploy Frontend to Vercel

Import the same GitHub repository into Vercel:

| Vercel Setting | Value |
|---|---|
| Root Directory | `client` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Add this Vercel environment variable:

```env
VITE_API_URL=https://<your-render-domain>
```

The included `client/vercel.json` routes refreshes on paths such as
`/posts/article-slug` and `/admin/login` back through the React SPA.

After Vercel gives you the final frontend domain, update `CLIENT_URL` in
Render to that exact origin, such as `https://studylog.vercel.app`, then
redeploy the backend.

### 5. Seed the Admin Account

Seeding deletes existing posts, categories, and users before adding the sample
content and admin account. Run it once only for a new or intentionally reset
database:

```bash
cd server
npm run seed
```

Because the deployed backend and local server use the same Atlas database when
configured with the same `MONGO_URI`, you can run the seed command locally
with the production Atlas values in your uncommitted `server/.env`.

### 6. Production Checks

1. Open the Vercel site and confirm publications load.
2. Refresh directly on `/posts/<slug>`; it should not show a Vercel 404.
3. Sign in at `/admin/login`.
4. Create a draft, publish it, and confirm it appears publicly.

---

## Password Reset

If the admin password is lost:
1. Update `ADMIN_PASSWORD` in `server/.env`
2. Run `npm run seed` again (this resets all data)
3. Or update the password directly in MongoDB Atlas using a bcrypt hash

---

## Dependencies

### Server
| Package | Version | License |
|---|---|---|
| express | ^4.18.2 | MIT |
| mongoose | ^7.6.3 | MIT |
| bcryptjs | ^2.4.3 | MIT |
| jsonwebtoken | ^9.0.2 | MIT |
| cookie-parser | ^1.4.6 | MIT |
| cors | ^2.8.5 | MIT |
| sanitize-html | ^2.11.0 | MIT |
| dotenv | ^16.3.1 | BSD-2-Clause |

### Client
| Package | Version | License |
|---|---|---|
| react | ^18.2.0 | MIT |
| react-router-dom | ^6.20.0 | MIT |
| react-quill | ^2.0.0 | MIT |
| dompurify | ^3.0.6 | Apache-2.0 |
| tailwindcss | ^3.3.6 | MIT |
| vite | ^5.0.0 | MIT |
=======
# studylog-main
>>>>>>> 642287cac5eb0d9f0d859ed756f22b724295ee6b
