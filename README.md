# Campus Cart

**Campus Cart** is a full-stack college student-to-student second-hand marketplace built exclusively for students of the same campus. Students can buy, sell, save to wishlist, post wanted requests, and coordinate safe on-campus meetups without dealing with strangers or shipping costs.

- **Live Website (Netlify):** https://spontaneous-llama-f162e8.netlify.app/
- **Backend API (Render):** https://campus-cart-api-vv7a.onrender.com
- **GitHub Repository (Public):** https://github.com/devashree-sawant/campus-cart

---

## Demo Student Account (For Reviewers)

You can sign in directly on the `/login` page (or click **Sign In with Demo Account**) using these non-admin student credentials:

- **Email:** `campuscart.demo@gmail.com`
- **Password:** `CampusCart@Demo2026`
- **Role:** `student` (not an administrator)

Preloaded data for the demo account includes a verified student profile, 4 sample listings (3 available, 1 sold), 3 saved wishlist items, 1 Wanted Board request, and 2 notifications.

---

## Main Features

- **Marketplace Browsing & Filtering:** Browse 32 predefined demo listings plus real student-created items across 8 categories (`Books and Study Materials`, `Electronics`, `Calculators`, `Stationery`, `College Accessories`, `Hostel Essentials`, `Sports Equipment`, `Other`).
- **Unified Search & Filters:** Reactive header search (desktop & mobile) and Explore toolbar matching product `title`, `description`, `category`, and `location`, combined with category, condition, price range, sorting, and pagination.
- **Student Authentication & Protected Routes:** JWT-based registration, login, logout, persistent sessions (`GET /api/auth/me`), `bcryptjs` password hashing, and route guards (`ProtectedRoute`).
- **Sell & Manage Listings:** Create listings with Cloudinary image uploads (Multer memory storage + strict JPEG/PNG/WEBP/GIF validation), edit own listings, mark items as Sold/Available, and delete own listings with strict ownership checks (`403` for non-owners).
- **Wishlist, Campus Passport & Dashboard:** Save/remove wishlist items, view and edit your Campus Passport profile, manage active/sold listings and exchange offers in your Dashboard.
- **Wanted Board, Messaging & Notifications:** Post wanted item requests, coordinate campus meetups via REST + Socket.IO messaging, and track notifications.
- **Moderation & Security:** Helmet security headers, strict CORS allowlisting, Express rate limiting, and role-protected `/admin` moderation routes.

---

## Technology Stack

- **Frontend:** React 19, Vite, JavaScript (ES Modules), CSS, React Router v7, Axios, Lucide React, Socket.IO Client
- **Backend:** Node.js, Express.js (ES Modules), Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Cloudinary, Multer, Socket.IO, Helmet, Express Rate Limit
- **Database:** MongoDB Atlas
- **Hosting:** Netlify (Frontend), Render (Backend)

---

## Project Architecture

```text
Campus-Cart/
├── backend/
│   ├── config/         # db.js, cloudinary.js, env.js
│   ├── controllers/    # auth, user, listing, wishlist, wanted, message, notification, exchange, admin
│   ├── middleware/     # authMiddleware, errorMiddleware, rateLimiter, uploadMiddleware, validateMiddleware
│   ├── models/         # User, Listing, Wishlist, Conversation, Message, Notification, Exchange, WantedPost, Badge, UserBadge, Report
│   ├── routes/         # Modular Express routers mounted under /api/*
│   ├── seeds/          # seedData.js, seedProducts.js (npm run seed), seedDemoAccount.js (npm run seed:demo)
│   ├── socket/         # socketHandler.js (JWT-authenticated Socket.IO rooms)
│   ├── utils/          # ApiError, asyncHandler, cloudinaryUpload, constants, jwt
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   ├── _redirects  # Netlify SPA fallback (/* /index.html 200)
│   │   └── images/     # 32 local product photographs + fallback.jpg
│   ├── src/
│   │   ├── components/ # Navbar, Footer, ProductCard, ProtectedRoute, Badge, EmptyState, Toast, ScrollToTop
│   │   ├── context/    # AuthProvider, MarketplaceProvider, useAuth, useMarketplace
│   │   ├── pages/      # Home, Explore, ProductDetails, Login, Register, SellItem, Wishlist, Messages, Dashboard, WantedBoard, Profile, Notifications, AdminDashboard, NotFound
│   │   ├── services/   # api.js (central Axios instance with VITE_API_URL + JWT interceptor)
│   │   ├── utils/      # constants.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── netlify.toml
├── .gitignore
└── README.md
```

---

## Database Information

Campus Cart uses **MongoDB Atlas** with 11 Mongoose collections:
`User`, `Listing`, `Wishlist`, `Conversation`, `Message`, `Notification`, `Exchange`, `WantedPost`, `Badge`, `UserBadge`, and `Report`.

- Predefined demo catalog items are marked `isSeeded: true` (`listingType: "seeded"`) with a unique `seedKey` for idempotent seeding.
- Student-created listings (including the demo student account's listings) are stored with `isSeeded: false`, `listingType: "user-created"`, and a `seller` ObjectId reference.

---

## Local Installation & Setup

### 1. Clone the repository

```powershell
git clone https://github.com/devashree-sawant/campus-cart.git
cd campus-cart
```

### 2. Configure Environment Variables

Copy the example files (never commit real `.env` files):

- **Backend (`backend/.env`):** copy from [backend/.env.example](file:///c:/Users/Hp/Desktop/Campus-Cart/backend/.env.example) and set:
  ```env
  PORT=5000
  NODE_ENV=development
  CLIENT_URL=http://localhost:5173
  MONGODB_URI=your_mongodb_atlas_connection_string
  JWT_SECRET=your_long_random_jwt_secret
  JWT_EXPIRES_IN=7d
  ALLOWED_COLLEGE_DOMAINS=
  CLOUDINARY_CLOUD_NAME=your_cloud_name
  CLOUDINARY_API_KEY=your_api_key
  CLOUDINARY_API_SECRET=your_api_secret
  ```
- **Frontend (`frontend/.env`):** copy from [frontend/.env.example](file:///c:/Users/Hp/Desktop/Campus-Cart/frontend/.env.example) and set:
  ```env
  VITE_API_URL=http://localhost:5000
  ```

### 3. Install Dependencies & Seed Database

```powershell
# Backend dependencies + seed 32 catalog items + seed demo student account
cd backend
npm install
npm run seed
npm run seed:demo
```

```powershell
# Frontend dependencies
cd ../frontend
npm install
```

### 4. Start Both Servers

Open two terminals:

```powershell
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run dev
```

```powershell
# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

---

## Testing Authenticated Features

1. Open `/login` and click **Sign In with Demo Account** (or copy `campuscart.demo@gmail.com` / `CampusCart@Demo2026`).
2. Confirm redirect to `/dashboard`, showing your 4 demo listings (`3` Active, `1` Sold) and `3` Wishlist items.
3. Visit `/explore`, type into the **header search bar** (e.g., `Casio`, `Electronics`, `Lamp`) and combine it with a **Category** filter—results update dynamically and clear cleanly.
4. Open `/wishlist` to view or toggle saved items.
5. Open `/profile` and click **Edit Profile** to update your hostel or bio and verify it persists on refresh.
6. Go to `/sell`, create a new listing (optionally uploading a `.jpg`/`.png` photo via Cloudinary), verify it appears on `/explore` and `/dashboard`, then edit, mark sold, or delete it from `/dashboard`.
7. Open `/wanted` to post or delete a wanted request, and test **Logout** from the navbar to confirm protected routes redirect back to `/login`.

---

## Deployment Notes

- **Frontend (Netlify):** Built from `frontend/` using `npm run build` publishing `dist/` with SPA fallback in `frontend/public/_redirects` and `VITE_API_URL` configured in Netlify environment variables.
- **Backend (Render):** Deployed from `backend/` using `npm install` and `npm start` (`node server.js` binding to `0.0.0.0`), with `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `CLOUDINARY_*` configured in Render environment variables.
