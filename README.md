# 🔥 DSA Quest — Roadmap Tracker

A gamified **Data Structures & Algorithms** progress tracker built with the **FARM stack** (FastAPI + React + MongoDB). Track your DSA journey through a Candy Crush-style map, maintain daily streaks, and conquer topics level by level.

![DSA Quest Banner](https://img.shields.io/badge/DSA-Quest-blueviolet?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=flat-square&logo=fastapi)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb)

---

## ✨ Features

- 🎮 **Gamified roadmap** — Candy Crush-style bubble map with topics & levels
- 🔥 **Daily streak tracking** — Automatically updates when you solve problems (timezone-aware)
- 🏆 **Progress tracking** — Visual progress bars per topic and overall completion %
- 🎉 **Celebrations** — Confetti & banners when you complete a topic
- 🔐 **Authentication** — Secure signup/login with JWT tokens
- 📱 **Responsive** — Works on desktop and mobile
- 🌙 **Dark theme** — Premium dark UI with glassmorphism effects

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, Tailwind CSS, Framer Motion |
| **Backend** | FastAPI, Python 3.10+ |
| **Database** | MongoDB Atlas (via Motor async driver) |
| **Auth** | JWT (python-jose) + bcrypt |

---

## 📁 Project Structure

```
dsa_road_map/
├── backend/
│   ├── api/
│   │   ├── __init__.py
│   │   ├── auth.py          # JWT auth & password hashing
│   │   ├── database.py      # MongoDB connection & roadmap loader
│   │   ├── main.py          # FastAPI routes (signup, login, progress)
│   │   └── models.py        # Pydantic models
│   ├── roadmap.json         # DSA topics & problems data
│   ├── requirements.txt
│   └── render.yaml          # Render deployment config
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── Roadmap.jsx  # Main game map
│   │   ├── api.js           # API base URL config
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.production      # Production API URL
│   └── vite.config.js
├── .gitignore
├── vercel.json              # Vercel SPA routing
└── README.md
```

---

## 🚀 Getting Started (Local Development)

### Prerequisites

- **Python 3.10+** with pip
- **Node.js 18+** with npm
- **MongoDB Atlas** account (or local MongoDB)

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/dsa-roadmap-tracker.git
cd dsa-roadmap-tracker
```

### 2. Setup Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

pip install -r requirements.txt
```

Create a `.env` file in the **project root**:

```env
MONGODB_URI=mongodb+srv://your_user:your_pass@cluster.mongodb.net/?appName=Cluster0
JWT_SECRET_KEY=your-secret-key-here
```

Start the backend:

```bash
uvicorn api.main:app --reload
```

### 3. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🌐 Deployment

| Service | Platform | Free Tier |
|---------|----------|-----------|
| Backend | [Render](https://render.com) | ✅ |
| Frontend | [Vercel](https://vercel.com) | ✅ |
| Database | [MongoDB Atlas](https://www.mongodb.com/atlas) | ✅ |

### Deploy Backend (Render)

1. Push to GitHub
2. Render → New Web Service → Connect repo
3. Set **Root Directory** = `backend`
4. **Build**: `pip install -r requirements.txt`
5. **Start**: `uvicorn api.main:app --host 0.0.0.0 --port $PORT`
6. Add env vars: `MONGODB_URI`, `JWT_SECRET_KEY`, `FRONTEND_URL`

### Deploy Frontend (Vercel)

1. Vercel → New Project → Import repo
2. Set **Root Directory** = `frontend`
3. Add env var: `VITE_API_URL` = your Render backend URL
4. Deploy

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/signup` | Create account | ❌ |
| `POST` | `/api/login` | Login & get JWT | ❌ |
| `GET` | `/api/roadmap` | Get all DSA topics & problems | ✅ |
| `GET` | `/api/progress` | Get user's progress & streak | ✅ |
| `POST` | `/api/progress` | Save solved problems & update streak | ✅ |

---

## 👤 Author

**Sumit** — Built with ❤️ for DSA mastery

---

## 📄 License

This project is for educational purposes.
