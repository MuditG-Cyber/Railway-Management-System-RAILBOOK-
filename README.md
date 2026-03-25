# RailBook - Railway Ticket Booking System

A premium, full-stack MERN application for railway ticket management.

## 🚀 Live Deployment Guide

### Phase 1: GitHub
1. Create a new repository on GitHub.
2. Push this entire folder:
   ```bash
   git init
   git add .
   git commit -m "Deploy: RailBook Production"
   git remote add origin YOUR_REPO_URL
   git push -u origin main
   ```

### Phase 2: Backend (Render.com)
1. Create a "Web Service".
2. Set Root Directory to `backend`.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. **Environment Variables:**
   - `MONGO_URI`: Your MongoDB Atlas URI.
   - `JWT_SECRET`: Any secret key.
   - `PORT`: 5000

### Phase 3: Frontend (Vercel)
1. Create a new Project.
2. Root Directory: `frontend`.
3. Framework: `Vite`.
4. **Environment Variables:**
   - `VITE_API_BASE_URL`: The URL of your Render backend + `/api`.

---

## 🛠️ Local Development
1. Start Backend: `cd backend && npm start`
2. Start Frontend: `cd frontend && npm run dev`
3. Access: http://localhost:5173

**Admin Account:**
- Email: `admin@railbook.com`
- Password: `admin123`
