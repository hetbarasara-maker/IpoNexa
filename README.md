# IpoNexa — IPO Information & Analysis Platform

A full-stack fintech dashboard for tracking **Upcoming, Open, Closed, and Listed IPOs** (Mainboard & SME), **Live GMP & History**, **Category-wise Subscription**, **Allotment Status**, and **Listing Performance**.

## Tech Stack
- **Frontend:** React.js (Vite), Material UI (MUI v5), Recharts, React Router, Axios
- **Backend:** Node.js, Express.js, REST API, JWT Authentication (`bcryptjs` + `jsonwebtoken`)
- **Database:** MongoDB (Mongoose ODM — compatible with **MongoDB Compass** & MongoDB Atlas)
- **Deployment:** Vercel (Frontend) + Render (Backend)

## Project Structure
```
ipo-nexa/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/auth.js
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed/seedIpos.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── theme.js
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
└── render.yaml
```

## Quick Start (Local Development)

### 1. Start MongoDB & Connect with MongoDB Compass
- Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or use a MongoDB Atlas URI).
- You can inspect the `ipo_nexa` database (`ipos` and `users` collections) directly in **MongoDB Compass**.

### 2. Backend Setup & Seed Data
```powershell
cd "d:\project work\ipo-pulse\backend"
copy .env.example .env
npm install
npm run seed
npm run dev
```
- API runs at `http://localhost:5000/api` (health check: `GET /api/health`).
- Demo login seeded: `demo@iponexa.in` / `password123` (Admin: `admin@iponexa.in` / `admin123`).

### 3. Frontend Setup
```powershell
cd "d:\project work\ipo-pulse\frontend"
copy .env.example .env
npm install
npm run dev
```
- Frontend runs at `http://localhost:5173`.
