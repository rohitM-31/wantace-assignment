# Northline Roofing — Config-Driven Estimator & Owner Panel

So, this is a full stack, kinda config driven roofing estimator for Northline Roofing & Exteriors ( Dale, the owner; Marcus, the bookkeeper ) Homeowners can get a real cost range in like about a minute, not even needing a phone call. Dale and Marcus can tweak prices, labels, and which questions are active from a login-protected panel , and the live site updates right away like instantly— none of that redeploy stuff, no restart. Also every question, every option, and every rate that the public side shows… comes from the database through the API. So yeah, nothing pricing related is hard coded in the frontend, which is nice and keeps things cleaner.

**Stack:** React (Vite) + Tailwind · Node/Express · MongoDB (Mongoose). Check `DECISIONS.md` for the why behind the choices.

## Live links

- Public estimator: `TODO — add your deployed Vercel/Netlify URL here`
- Owner panel: `TODO — add your deployed Vercel/Netlify URL here` + `/admin/login`
- API: `TODO — add your deployed Render/Railway URL here`
- Test owner login: username `admin`, password `roofing2026!` (or whatever you set `ADMIN_USERNAME`/`ADMIN_PASSWORD` to — see below)

## Project structure

```
roof-estimator-monorepo/
├── client/     React (Vite) app — public estimator + owner panel
├── server/     Express API — config, estimate, auth, admin endpoints
├── DECISIONS.md
├── AI_LOG.md
└── README.md
```

## Running locally from a clean clone

**Prerequisites:** Node.js 18+, npm, and a MongoDB connection string (a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster works fine , local `mongod` works too if you have it installed).

```bash
git clone 
cd roof-estimator-monorepo

# 1. Install dependencies for both apps
npm run install:all

# 2. Configure the server
cp server/.env.example server/.env
```

# 3. Configure the client
cp client/.env.example client/.env
# defaults to http://localhost:4000, which matches step 4 below

# 4. Seed the database with the client's current config + historical leads
npm run seed

# 5. Run both apps (in two terminals, or use the single command below)
npm run dev:server     # http://localhost:4000
npm run dev:client     # http://localhost:5173
```

Visit `http://localhost:5173` for the public estimator, or `http://localhost:5173/admin/login` for the owner panel.

## Environment variables

### `server/.env` (copy from `server/.env.example`)

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `wantance@2026` |

| Variable | Description |
|---|---|
| `DATABASE_URL` | MongoDB connection string, including the database name. |
| `PORT` | Port the API listens on (default `4000`). |
| `CLIENT_ORIGIN` | Comma-separated list of origins allowed to call the API (your deployed frontend URL). |
| `JWT_SECRET` | Long random string used to sign owner-panel session tokens. |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Owner panel login credentials. |

### `client/.env` (copy from `client/.env.example`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the API, no trailing slash. |

## Running tests

```bash
npm run test:server
```

Covers the calculation engine (`server/src/services/calculator.js`): the documented formula, min/max validation, rejecting tampered/unknown option values, and behavior when a question is toggled off.

## Deploying

This repo deploys as two independent services: the API (Render, Railway, or similar) and the static frontend (Vercel or Netlify). They don't need to be on the same platform.

### 1. Database — MongoDB Atlas

Create a free M0 cluster at [cloud.mongodb.com](https://cloud.mongodb.com), add a database user, and under **Network Access** allow `0.0.0.0/0` (or your host's specific egress IPs once you know them). Copy the connection string — that's your `DATABASE_URL`.

### 2. API — Render (or Railway)

A `render.yaml` blueprint is included at the repo root — in Render, choose **New → Blueprint** and point it at this repo, or configure a Web Service by hand:

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: all of the `server/.env` variables above, plus `NODE_ENV=production`

Once deployed, run the seed script once against the production database (e.g. via Render's shell, or locally with `DATABASE_URL` temporarily pointed at production):

```bash
DATABASE_URL="<your atlas uri>" npm run seed --prefix server
```

### 3. Frontend — Vercel (or Netlify)

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL` = your deployed API URL
- A `client/vercel.json` is included so client-side routes (`/admin`, `/admin/login`) work on direct load/refresh, not just via in-app navigation.

### 4. Close the loop

Update the API's `CLIENT_ORIGIN` env var to the frontend's real deployed URL (comma-separate multiple if needed) and redeploy the API — CORS will reject the frontend's requests otherwise. Then update the live links at the top of this file.

## Verifying the deployment

1. Open the public estimator in a normal window, complete it, and confirm you land on a result screen with a price range.
2. Open the owner panel URL in an **incognito** window — confirm you're redirected to `/admin/login` and cannot see any data.
3. Log in, change a rate (e.g. set Architectural Shingle to $7.00/sq ft) in **Prices & Questions**, save.
4. In a separate incognito window, complete the public estimator again with the same answers — confirm the price reflects the change, with no server restart or redeploy in between.
5. Check the **Leads** tab — both submissions should be listed with their answers expandable.
