# Campus Cart

Campus Cart is a full-stack college student marketplace designed for students to discover, list, save and exchange pre-owned campus essentials. The project includes a responsive React frontend and an Express/MongoDB API.

## Live Demo

- **Website:** https://spontaneous-llama-f162e8.netlify.app/
- **GitHub:** https://github.com/devashree-sawant/campus-cart
- **Backend health endpoint:** `https://<your-deployed-backend-domain>/api/health` (replace with the deployed API host).

> The GitHub URL is the intended repository URL. Repository visibility must be set to Public in GitHub account settings before external reviewers can access it.

## Features

- Browse marketplace listings with keyword search, category, condition and price filters.
- View listing details, seller information, item condition and meetup location.
- Student registration, login, JWT-based protected routes and profile management.
- Create, edit and delete your own listings.
- Save and remove listings from a personal wishlist.
- Student dashboard for managing listings and campus exchanges.
- Wanted board, messaging and notifications for signed-in users.
- Responsive layout for mobile and desktop screens.

## Technology Stack

- **Frontend:** React, Vite, JavaScript, CSS, React Router, Axios, Lucide React, Socket.IO Client.
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Multer, Cloudinary, Socket.IO.
- **Deployment:** Netlify frontend; Express backend can be deployed on Render; MongoDB Atlas database.

## Repository Structure

```text
backend/   Express API, models, controllers, routes and seed scripts
frontend/  React + Vite application and static assets
netlify.toml
README.md
```

## Local Development Setup

### Requirements

- Node.js 20 or newer
- npm
- MongoDB Atlas connection string (or a reachable MongoDB instance)

### 1. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`. Fill in `MONGODB_URI` and a strong random `JWT_SECRET` in `backend/.env`. Cloudinary values are optional for local development, but production image uploads require valid Cloudinary configuration.

Start the backend:

```bash
npm run dev
```

The API runs on `http://localhost:5000`. To populate the public sample catalogue, run this in another backend terminal:

```bash
npm run seed
```

### 2. Configure the frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

Set `VITE_API_URL=http://localhost:5000` in `frontend/.env`, then run:

```bash
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Reviewer Demo Account

Run the dedicated demo seed after configuring the backend database and starting with valid environment variables:

```bash
cd backend
npm run seed:demo
```

The seed creates or refreshes a low-privilege student account, three owned sample listings and two wishlist entries. It is safe to run again.

| Field | Demo value |
|---|---|
| Email | `campuscart.demo@gmail.com` |
| Password | `CampusCart@Demo2026` |

These are public reviewer credentials only. Do not reuse this password for any personal account. The demo login will work on the live site only after the seed has been run against the same MongoDB database used by the deployed backend.

## Environment Variables

### Backend (`backend/.env`)

See [`backend/.env.example`](backend/.env.example). Required values:

- `MONGODB_URI` — MongoDB connection string.
- `JWT_SECRET` — strong random signing secret.
- `JWT_EXPIRES_IN` — token lifetime (default `7d`).
- `CLIENT_URL` — comma-separated allowed frontend origins, including the Netlify production URL.
- `PORT` — server port (default `5000`).
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — required for hosted image uploads.

Optional demo seed overrides: `DEMO_ACCOUNT_EMAIL` and `DEMO_ACCOUNT_PASSWORD`. If changed, update the login page demo credentials and this README to match.

### Frontend (Netlify environment)

Set `VITE_API_URL` to the deployed Express backend origin, without a trailing slash. This variable is embedded at build time, so trigger a new frontend deployment after changing it.

## Deployment

### Netlify frontend

The root `netlify.toml` configures:

- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `dist`
- SPA fallback: `/* /index.html 200`

Set `VITE_API_URL` in Netlify site environment variables and redeploy.

### Express backend

Deploy the `backend` directory to a Node hosting provider such as Render. Set the backend environment variables described above. Add the exact Netlify site origin to `CLIENT_URL`, then redeploy the backend. Confirm the API and MongoDB connection at `/api/health`.

## Security Notes

- Never commit `.env` files, database connection strings, Cloudinary secrets or production JWT secrets.
- The reviewer account is intentionally a public, low-privilege demo account.
- Do not use the reviewer account for real personal data or transactions.

## Demo Video Checklist

Show the homepage, Explore search and category filtering, listing details, reviewer login, profile, wishlist, dashboard and creating a listing. The video should demonstrate authenticated features, not only browsing and the login screen.
