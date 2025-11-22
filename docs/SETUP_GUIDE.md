# Setup Guide - Time-Locked Daily Checklist

## Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- Expo CLI (for mobile)

---

## Backend Setup

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 4. Database Setup

```bash
# Create PostgreSQL database
createdb locked_checklist

# Run Alembic migrations
alembic upgrade head
```

### 5. Start Backend Server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at `http://localhost:8000`

---

## Web App Setup

### 1. Install Dependencies

```bash
cd web
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with API URL
```

### 3. Start Development Server

```bash
npm run dev
```

Web app will be available at `http://localhost:5173`

---

## Mobile App Setup

### 1. Install Dependencies

```bash
cd mobile
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with API URL
```

### 3. Start Expo Server

```bash
npm start
```

Then:

- Press `i` for iOS simulator
- Press `a` for Android emulator
- Press `w` for web preview

---

## Services Setup

### Notification Service

```bash
cd backend/microservices/notification_service
python -m notification_service.main
```

### Analytics Service (runs nightly)

Included in main backend via APScheduler

### Audio Service (optional)

```bash
cd backend/microservices/audio_service
python -m audio_service.main
```

---

## Testing

### Backend Tests

```bash
cd backend
pytest
```

### Backend with Coverage

```bash
pytest --cov=app tests/
```

---

## Database Schema

The database schema is auto-created via Alembic migrations.

Tables created:

- `users`
- `tasks`
- `task_categories`
- `task_checks`
- `voice_settings`
- `analytics`

---

## Troubleshooting

### Port Already in Use

```bash
# Find and kill process on port 8000
lsof -ti:8000 | xargs kill -9
```

### Database Connection Error

```bash
# Check PostgreSQL is running
psql -U postgres

# Verify DATABASE_URL in .env
```

### CORS Errors

Update `CORS_ORIGINS` in `.env` to include your frontend URLs

---

## Next Steps

1. Create admin user
2. Configure notification service
3. Set up optional cloud TTS (Google/AWS)
4. Deploy to production (see DEPLOYMENT.md)
