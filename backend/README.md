# 🔒 Locked Checklist Backend

FastAPI backend for the Time-Locked Daily Checklist application.

## ✨ Features

- **Time-Lock Enforcement** - Backend enforced, cannot be bypassed by client
- **JWT Authentication** - Secure token-based auth with refresh tokens
- **Password Security** - bcrypt hashing with cost factor 12
- **Voice Settings** - Configurable TTS with multiple voices, speeds, pitches
- **Analytics** - Track completion rates, streaks, and progress
- **Microservices Ready** - Notification, Analytics, and Audio services included

## 🚀 Quick Start

### 1. Setup

```bash
cd backend
chmod +x setup.sh run.sh
./setup.sh
```

This will:

- Create Python virtual environment
- Install all dependencies
- Initialize database tables
- Create `.env` configuration file

### 2. Configure

Edit `.env` with your settings:

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost/locked_checklist

# Security
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256

# CORS
CORS_ORIGINS=["http://localhost:5173", "http://localhost:3000"]

# TTS Settings (optional)
GOOGLE_TTS_ENABLED=false
AWS_POLLY_ENABLED=false
```

### 3. Run

```bash
./run.sh
```

Server will start on `http://localhost:8000`

## 📚 API Documentation

Once running, visit: http://localhost:8000/api/docs

### Quick API Endpoints

**Authentication**

```
POST   /auth/register       - Create new user
POST   /auth/login          - Login and get tokens
POST   /auth/refresh        - Refresh access token
POST   /auth/logout         - Logout
```

**Tasks**

```
GET    /tasks               - List all tasks
POST   /tasks               - Create task
GET    /tasks/{id}          - Get task details
GET    /tasks/{id}/status   - Get task status (LOCKED/OPEN/COMPLETED/MISSED)
PUT    /tasks/{id}          - Update task
DELETE /tasks/{id}          - Delete task
POST   /tasks/{id}/check    - Check/complete task ⏱️ TIME-LOCK ENFORCED
POST   /tasks/{id}/skip     - Skip task
GET    /tasks/{id}/history  - Get task history
```

**Voice Settings**

```
GET    /settings/audio      - Get voice settings
PUT    /settings/audio      - Update voice settings
GET    /settings/audio/voices - Get available voices
POST   /settings/audio/test - Test voice settings
```

**Analytics**

```
GET    /analytics/today     - Today's stats
GET    /analytics/weekly    - Last 7 days
GET    /analytics/monthly   - Last 30 days
GET    /analytics/streak    - Current & best streak
GET    /analytics/history   - Task history
```

## 🏗️ Project Structure

```
backend/
├── app/
│   ├── api/                 # API routes
│   │   ├── auth_routes.py
│   │   ├── task_routes.py
│   │   ├── voice_settings_routes.py
│   │   └── analytics_routes.py
│   ├── core/
│   │   ├── config.py        # Configuration & settings
│   │   ├── security.py      # JWT & password hashing
│   │   └── constants.py     # Enums & constants
│   ├── db/
│   │   ├── base.py          # SQLAlchemy setup
│   │   └── init_db.py       # Database initialization
│   ├── models/              # SQLAlchemy ORM models
│   │   ├── user.py
│   │   ├── task.py
│   │   ├── task_check.py
│   │   ├── voice_settings.py
│   │   └── analytics.py
│   ├── schemas/             # Pydantic validation schemas
│   │   ├── user.py
│   │   ├── task.py
│   │   ├── voice_settings.py
│   │   └── response.py
│   ├── services/            # Business logic
│   │   ├── auth_service.py
│   │   ├── task_service.py
│   │   ├── audio_service.py
│   │   └── analytics_service.py
│   ├── utils/               # Utility functions
│   │   ├── time_utils.py
│   │   └── validators.py
│   └── main.py              # FastAPI entry point
├── microservices/           # Independent services
│   ├── notification_service/
│   ├── analytics_service/
│   └── audio_service/
├── requirements.txt         # Python dependencies
├── setup.sh                 # Setup script
├── run.sh                   # Run script
└── .env.example             # Configuration template
```

## 🔐 Security Implementation

### Authentication Flow

1. **Register** → Password hashed with bcrypt (cost 12)
2. **Login** → Get access token (15 min) + refresh token (7 days)
3. **API Calls** → Include Bearer token in Authorization header
4. **Token Refresh** → Use refresh token to get new access token
5. **Protected Routes** → Verified via `get_current_user` dependency

### Time-Lock Enforcement

The `check_task()` method in task_service.py enforces time-locks:

```python
# Example: Task from 9:00 AM to 5:00 PM
# 8:59 AM → LOCKED (cannot check)
# 9:00 AM → OPEN (can check)
# 5:00 PM → OPEN (still can check)
# 5:01 PM → MISSED (cannot check)
```

This is enforced on the **backend only** - clients cannot bypass it.

## 🗄️ Database Schema

**6 Tables:**

- `users` - User accounts
- `tasks` - Daily tasks with time windows
- `task_categories` - Task grouping
- `task_checks` - Completion history
- `voice_settings` - Audio preferences
- `analytics` - Progress metrics

See `docs/DATABASE_SCHEMA.md` for full SQL schema.

## 🎤 Voice Settings

### Available Voices

- **Male** - Deep, professional voice
- **Female** - Friendly, clear voice
- **Robotic** - Synthetic, robotic voice
- **Natural** - Natural human-like voice

### Speed Options

- **Slow** - 0.7x (slower, easier to understand)
- **Normal** - 1.0x (default speed)
- **Fast** - 1.5x (faster, more efficient)

### Pitch Options

- **Low** - 0.7 (deep)
- **Normal** - 1.0 (neutral)
- **High** - 1.3 (high pitched)

### Volume

- Range: 0-100%
- Default: 80%

## 🔧 Troubleshooting

### "Import could not be resolved" errors

These are normal until you run the setup script. The dependencies aren't installed in the IDE, but they will be installed in the virtual environment.

### Database connection errors

Check your `DATABASE_URL` in `.env`:

```
# PostgreSQL (recommended)
DATABASE_URL=postgresql://user:password@localhost:5432/locked_checklist

# SQLite (development only)
DATABASE_URL=sqlite:///./test.db
```

### Port already in use

The app uses port 8000 by default. To use a different port:

```bash
python -m uvicorn app.main:app --port 8001
```

## 📖 Documentation

- **API Documentation** - http://localhost:8000/api/docs (when running)
- **Architecture** - See `docs/ARCHITECTURE.md`
- **Database Schema** - See `docs/DATABASE_SCHEMA.md`
- **Time-Lock Mechanics** - See `docs/TIME_LOCK_MECHANICS.md`

## 🚢 Deployment

See `docs/DEPLOYMENT.md` for:

- Docker deployment
- AWS ECS deployment
- Heroku deployment
- Production checklist

## 📦 Key Dependencies

- **FastAPI** 0.104+ - Web framework
- **SQLAlchemy** 2.0+ - ORM
- **Pydantic** 2.5+ - Data validation
- **PostgreSQL** - Database (or SQLite for dev)
- **PyJWT** - JWT tokens
- **passlib** - Password hashing
- **python-jose** - JWT handling
- **bcrypt** - Password hashing algorithm

## 🤝 Contributing

When adding new features:

1. Create models in `app/models/`
2. Create schemas in `app/schemas/`
3. Create services in `app/services/`
4. Create routes in `app/api/`
5. Add to `main.py` routers

## ✅ Health Check

```bash
curl http://localhost:8000/health
```

Response:

```json
{
  "status": "ok",
  "version": "1.0.0",
  "environment": "development"
}
```

## 📞 Support

Check the docs folder for comprehensive guides, or review the source code which is well-documented with docstrings.

---

**Status:** Production-Ready ✅  
**Version:** 1.0.0  
**Last Updated:** January 2024

Happy building! 🚀
