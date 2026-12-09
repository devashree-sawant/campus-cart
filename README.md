# Campus Cart

Campus Cart is a full-stack college student marketplace built exclusively for students of the same college.

## Tech Stack

- **Frontend:** React + Vite (JavaScript), CSS, React Router, Axios, Lucide React, Socket.IO Client
- **Backend:** Node.js, Express.js (ES Modules), MongoDB Atlas, Mongoose, JWT, bcryptjs, Cloudinary, Multer, Socket.IO
- **Deployment:** Netlify (Frontend), Render (Backend), MongoDB Atlas (Database)

## Marketplace Categories

- Books and Study Materials
- Electronics
- Calculators
- Stationery
- College Accessories
- Hostel Essentials
- Sports Equipment
- Other

## Local Development Setup

### 1. Backend Setup

```powershell
cd backend
npm install
# Copy .env.example to .env and fill in MONGODB_URI, JWT_SECRET, and optional CLOUDINARY_* keys
npm run seed   # Populates 32 predefined demo listings idempotently
npm run dev    # Runs on http://localhost:5000
```

### 2. Frontend Setup

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev    # Runs on http://localhost:5173
```

## Netlify Deployment (Frontend Only)

1. Connect the repository to **Netlify**.
2. `netlify.toml` is preconfigured with:
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **SPA fallback:** `frontend/public/_redirects` (`/* /index.html 200`)
3. Add the environment variable in Netlify:
   - `VITE_API_URL=https://<your-deployed-backend-domain>`
4. Update `CLIENT_URL` on your deployed Express backend (e.g. Render) to include your Netlify URL (`https://<your-site>.netlify.app`) so CORS allows browser requests.
