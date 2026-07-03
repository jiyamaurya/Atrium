# 🎓 Smart Campus Utility App

A full-stack web application for college students to manage their daily academic life — tasks, attendance, timetable, notices, notes and a beautiful profile. Built with **Next.js 14**, **Express**, **MongoDB**, **Tailwind CSS**, **JWT auth**, and a **6-theme design system**.

> Visually stunning, fully responsive, production-ready. Glassmorphism, smooth animations, accessible, mobile-first.

---

## ✨ Highlights

- 🎨 **6 hand-crafted themes** — Midnight Navy, Obsidian Purple, Arctic White, Warm Parchment, Forest Green, Rose Gold — switchable from anywhere, persisted in `localStorage`.
- 📊 **Recharts** donut charts + 30-day attendance heatmap.
- 📋 **Kanban task board** with `@dnd-kit` drag-and-drop.
- 📝 **Rich text notes** editor (bold, italic, headings, lists, quotes, code).
- 🔔 **Toast notifications** for every action.
- 🌓 **Glassmorphism** sidebar and frosted cards throughout the dashboard.
- 🔐 **JWT auth** with httpOnly cookies, role-based access (Student / Admin).
- 📱 **Fully responsive** — hamburger menu for sidebar on mobile.
- 🌐 **Works without MongoDB** — graceful in-memory fallback for instant local testing.

---

## 📁 Folder Structure

```
smart-campus/
├── backend/                # Express + Mongoose API
│   ├── config/db.js        # Mongo + in-memory fallback
│   ├── models/             # User, Task, Timetable, Attendance, Notice, Note
│   ├── middleware/         # JWT auth, admin-only
│   ├── routes/             # /api/auth, /tasks, /timetable, etc.
│   ├── utils/              # in-memory store with seeded demo data
│   └── server.js           # Entry point
└── frontend/               # Next.js 14 (App Router) + TypeScript
    ├── app/
    │   ├── (auth)/login, signup
    │   ├── (dashboard)/dashboard, timetable, tasks, attendance, notices, notes, profile, settings
    │   ├── page.tsx        # Landing page
    │   ├── layout.tsx      # Theme + Toast providers, anti-flash script
    │   └── globals.css     # 6-theme CSS variables + components
    ├── components/         # Sidebar, Navbar, StatsCard, ThemeSwitcher, etc.
    └── lib/                # api.ts (Axios), types.ts, utils.ts
```

---

## 🚀 Quick Start

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Set environment variables (optional)

Both projects ship with sensible defaults so you can run **without** any `.env` files. The backend will boot with an **in-memory store** seeded with demo data.

To use real services, copy `.env.example` to `.env` in each folder:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit values as needed.

### 3. Run the dev servers

```bash
# Terminal 1 — backend on http://localhost:5000
cd backend && npm run dev

# Terminal 2 — frontend on http://localhost:3000
cd frontend && npm run dev
```

Open `http://localhost:3000` and sign in with the demo credentials below.

---

## 🔑 Demo Credentials

> Available **automatically** thanks to the seeded in-memory store. Change `backend/utils/inMemoryStore.js` to edit them.

| Role | Email | Password |
|---|---|---|
| Student | `student@campus.edu` | `student123` |
| Admin | `admin@campus.edu` | `admin123` |
| Student 2 | `riya@campus.edu` | `riya123` |

Admins can post notices and edit the timetable; students get full task/notes/attendance access.

---

## 🌐 Environment Variables

### Backend (`backend/.env`)

| Variable | Required? | Notes |
|---|---|---|
| `PORT` | no | defaults to `5000` |
| `CLIENT_URL` | no | defaults to `http://localhost:3000` |
| `JWT_SECRET` | yes (prod) | long random string |
| `JWT_EXPIRES_IN` | no | defaults to `7d` |
| `MONGODB_URI` | no | falls back to in-memory if missing |
| `CLOUDINARY_CLOUD_NAME` | no | for avatar uploads |
| `CLOUDINARY_API_KEY` | no | |
| `CLOUDINARY_API_SECRET` | no | |

### Frontend (`frontend/.env`)

| Variable | Required? | Notes |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | no | defaults to `http://localhost:5000/api` |

---

## 📡 API Reference

All endpoints return JSON. Protected routes require the JWT cookie (auto-sent via `withCredentials`).

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/tasks
POST   /api/tasks
PUT    /api/tasks/:id
DELETE /api/tasks/:id

GET    /api/timetable
POST   /api/timetable          (admin)
PUT    /api/timetable/:id      (admin)
DELETE /api/timetable/:id      (admin)

GET    /api/attendance
POST   /api/attendance
PUT    /api/attendance/:id     (admin)

GET    /api/notices
POST   /api/notices            (admin)
DELETE /api/notices/:id        (admin)

GET    /api/notes
POST   /api/notes
PUT    /api/notes/:id
DELETE /api/notes/:id

GET    /api/profile
PUT    /api/profile
POST   /api/profile/avatar
POST   /api/profile/password
DELETE /api/profile
```

---

## 🗄️ Database Schemas (Mongoose)

```js
User       { name, email, password (hashed), studentId, role, branch, year, phone, avatar }
Task       { userId, title, subject, description, dueDate, priority, status }
Timetable  { day, time, subject, room, teacher }
Attendance { userId, subject, date, status }
Notice     { adminId, adminName, title, content, category, fileUrl }
Note       { userId, title, content, subject, isPinned, attachments[] }
```

All passwords are hashed with **bcryptjs** (10 rounds). JWTs are signed with HS256 and stored in **httpOnly** cookies.

---

## 🎨 Theme System

All theming is driven by CSS variables in `frontend/app/globals.css`. Every component reads colors from `var(--accent)`, `var(--bg-surface)`, `var(--text-primary)`, etc. Switching the `data-theme` attribute on `<html>` instantly re-skins the whole app with a 300ms transition.

```ts
// Switch theme anywhere:
import { useTheme } from '@/components/ThemeProvider';
const { theme, setTheme, isDark } = useTheme();
setTheme('obsidian-purple');
```

The active theme is persisted to `localStorage` and applied **before first paint** via an inline script in `app/layout.tsx`, eliminating flash-of-unstyled-theme.

---

## ☁️ Deployment

- **Frontend** → Vercel (`vercel deploy`, no extra config)
- **Backend** → Railway / Render / Fly.io
- **Database** → MongoDB Atlas (free tier works fine)

Set the environment variables in each platform's dashboard. Set `CLIENT_URL` to your deployed frontend URL on the backend, and `NEXT_PUBLIC_API_URL` to your deployed backend URL on the frontend.

---

## 🧪 Tested With

- Node 18, 20
- npm 9, 10
- Chrome / Safari / Firefox latest
- Mobile browsers (iOS Safari, Chrome Android)

---

## 📜 License

MIT — built as a portfolio project. Use it, learn from it, ship it.