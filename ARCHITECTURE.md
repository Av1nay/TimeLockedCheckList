# Time-Locked Daily Checklist App - System Architecture

## 📐 System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      USER INTERFACES                             │
├──────────────────────┬──────────────────────┬──────────────────┤
│   React Web App      │  React Native Mobile │  Admin Dashboard  │
│   (SPA)              │  (Expo)              │  (React)          │
└──────────────────────┴──────────────────────┴──────────────────┘
                              │
                    ┌─────────┴──────────┐
                    │   API GATEWAY      │
                    │   (FastAPI)        │
                    └─────────┬──────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
   ┌────▼──────┐      ┌──────▼────────┐     ┌─────▼──────┐
   │   MAIN    │      │    WEBSOCKET  │     │  WEBSOCKET │
   │   REST    │      │    SERVER     │     │   QUEUES   │
   │   ROUTES  │      │  (Real-time)  │     │ (Bull/RQ)  │
   └────┬──────┘      └───────────────┘     └────────────┘
        │
        ├─────────────────────────────────────────┐
        │                                         │
   ┌────▼──────────────┐              ┌──────────▼──────┐
   │    SERVICES       │              │   MICROSERVICES  │
   ├─────────────────┤              ├──────────────────┤
   │ • Task Service  │              │ • Notification   │
   │ • User Service  │              │ • Audio Gen      │
   │ • Auth Service  │              │ • Analytics      │
   │ • Audio Service │              │ • Email Queue    │
   │ • Time Service  │              │                  │
   └────┬──────────────┘              └──────────┬───────┘
        │                                       │
        ├───────────────────┬───────────────────┤
        │                   │                   │
   ┌────▼──────────┐   ┌────▼────────┐  ┌──────▼──────┐
   │  POSTGRESQL   │   │   REDIS     │  │   S3 BUCKET │
   │  DATABASE     │   │   CACHE     │  │  (Audio     │
   │               │   │   SESSION   │  │   Files)    │
   └───────────────┘   └─────────────┘  └─────────────┘
```

---

## 📁 Folder Structure

```
lockedChecklist/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI app entry
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   ├── config.py              # Settings, env vars
│   │   │   ├── security.py            # JWT, password hashing
│   │   │   └── constants.py           # App constants
│   │   ├── db/
│   │   │   ├── __init__.py
│   │   │   ├── base.py                # SQLAlchemy setup
│   │   │   ├── session.py             # DB session
│   │   │   └── migrations/            # Alembic migrations
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py                # User model
│   │   │   ├── task.py                # Task model
│   │   │   ├── task_check.py          # TaskCheck history
│   │   │   ├── voice_settings.py      # Audio preferences
│   │   │   ├── category.py            # Task categories
│   │   │   └── analytics.py           # Analytics models
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── user.py                # User schemas
│   │   │   ├── task.py                # Task schemas
│   │   │   ├── voice_settings.py      # Audio schemas
│   │   │   └── response.py            # Common responses
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── user_service.py        # User logic
│   │   │   ├── task_service.py        # Task logic, time-lock
│   │   │   ├── audio_service.py       # TTS, voice prep
│   │   │   ├── notification_service.py # Alerts
│   │   │   ├── auth_service.py        # JWT, login
│   │   │   └── analytics_service.py   # Stats, streaks
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── auth_routes.py         # /auth/*
│   │   │   ├── task_routes.py         # /tasks/*
│   │   │   ├── user_routes.py         # /users/*
│   │   │   ├── voice_settings_routes.py # /settings/audio
│   │   │   ├── analytics_routes.py    # /analytics/*
│   │   │   └── websocket_routes.py    # WebSocket handlers
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── time_utils.py          # Time-lock logic
│   │       └── validators.py          # Data validation
│   ├── microservices/
│   │   ├── notification_service/
│   │   │   ├── __init__.py
│   │   │   ├── main.py                # APScheduler worker
│   │   │   └── tasks.py               # Scheduled jobs
│   │   ├── analytics_service/
│   │   │   ├── __init__.py
│   │   │   └── main.py                # Analytics processor
│   │   └── audio_service/
│   │       ├── __init__.py
│   │       ├── main.py                # Audio generation
│   │       └── tts_engine.py          # TTS integrations
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
│
├── web/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── index.js
│   │   ├── App.jsx
│   │   ├── api/
│   │   │   ├── client.js              # Axios instance
│   │   │   ├── auth.js
│   │   │   ├── tasks.js
│   │   │   ├── settings.js
│   │   │   └── analytics.js
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.jsx
│   │   │   │   └── RegisterForm.jsx
│   │   │   ├── tasks/
│   │   │   │   ├── TaskList.jsx
│   │   │   │   ├── TaskCard.jsx
│   │   │   │   ├── TaskForm.jsx
│   │   │   │   └── TimeLockBadge.jsx
│   │   │   ├── audio/
│   │   │   │   ├── AudioSettings.jsx
│   │   │   │   ├── VoiceSelector.jsx
│   │   │   │   └── AudioPreview.jsx
│   │   │   ├── dashboard/
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── ProgressChart.jsx
│   │   │   │   └── StreakDisplay.jsx
│   │   │   └── common/
│   │   │       ├── Navbar.jsx
│   │   │       ├── Sidebar.jsx
│   │   │       └── LoadingSpinner.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useAudioSettings.js
│   │   │   ├── useTTS.js              # Text-to-speech hook
│   │   │   └── useTime.js
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── TaskContext.jsx
│   │   │   └── AudioContext.jsx
│   │   ├── services/
│   │   │   ├── ttsEngine.js           # Web Speech API wrapper
│   │   │   └── audioManager.js        # Audio playback
│   │   ├── utils/
│   │   │   ├── timeUtils.js
│   │   │   └── validators.js
│   │   ├── styles/
│   │   │   ├── index.css
│   │   │   ├── components.css
│   │   │   └── responsive.css
│   │   └── pages/
│   │       ├── LoginPage.jsx
│   │       ├── DashboardPage.jsx
│   │       ├── TasksPage.jsx
│   │       ├── AudioSettingsPage.jsx
│   │       └── ProfilePage.jsx
│   ├── package.json
│   └── .env.example
│
├── mobile/
│   ├── app.json
│   ├── package.json
│   ├── .env.example
│   ├── src/
│   │   ├── navigation/
│   │   │   ├── RootNavigator.js
│   │   │   └── TaskNavigator.js
│   │   ├── screens/
│   │   │   ├── auth/
│   │   │   │   ├── LoginScreen.js
│   │   │   │   └── RegisterScreen.js
│   │   │   ├── tasks/
│   │   │   │   ├── TaskListScreen.js
│   │   │   │   ├── TaskDetailScreen.js
│   │   │   │   └── CategoryScreen.js
│   │   │   ├── audio/
│   │   │   │   ├── AudioSettingsScreen.js
│   │   │   │   ├── VoiceTestScreen.js
│   │   │   │   └── NotificationSettingsScreen.js
│   │   │   ├── dashboard/
│   │   │   │   ├── DashboardScreen.js
│   │   │   │   ├── ProgressScreen.js
│   │   │   │   └── HistoryScreen.js
│   │   │   └── common/
│   │   │       └── SettingsScreen.js
│   │   ├── components/
│   │   │   ├── TaskCard.js
│   │   │   ├── AudioController.js     # TTS player
│   │   │   ├── TimeLockDisplay.js
│   │   │   ├── ProgressChart.js
│   │   │   └── LoadingSpinner.js
│   │   ├── services/
│   │   │   ├── apiClient.js           # Axios with auth
│   │   │   ├── ttsEngine.js           # Expo.Speech wrapper
│   │   │   ├── storageService.js      # AsyncStorage
│   │   │   ├── notificationService.js # Expo Notifications
│   │   │   └── syncService.js         # Offline sync
│   │   ├── context/
│   │   │   ├── AuthContext.js
│   │   │   ├── TaskContext.js
│   │   │   └── AudioContext.js
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useTTS.js
│   │   │   ├── useOfflineSync.js
│   │   │   └── useTaskTime.js
│   │   ├── utils/
│   │   │   ├── timeUtils.js
│   │   │   └── constants.js
│   │   └── styles/
│   │       ├── colors.js
│   │       ├── spacing.js
│   │       └── typography.js
│   └── App.js
│
└── docs/
    ├── DATABASE_SCHEMA.md             # SQL schema details
    ├── API_DOCUMENTATION.md           # REST endpoints
    ├── VOICE_SETTINGS_GUIDE.md        # TTS config
    ├── TIME_LOCK_MECHANICS.md         # Task locking logic
    ├── MICROSERVICES.md               # Service details
    ├── SETUP_GUIDE.md                 # Installation steps
    └── DEPLOYMENT.md                  # Docker, cloud setup
```

---

## 🗄️ Database Schema

### Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(255) UNIQUE NOT NULL,
  hashed_password VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  timezone VARCHAR(50) DEFAULT 'UTC',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Tasks Table

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category_id UUID REFERENCES task_categories(id),
  start_time TIME NOT NULL,           -- Task window opens
  end_time TIME NOT NULL,             -- Task window closes
  is_daily_repeating BOOLEAN DEFAULT TRUE,
  is_completed_today BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  skipped BOOLEAN DEFAULT FALSE,
  skip_reason VARCHAR(255),
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### TaskChecks (History) Table

```sql
CREATE TABLE task_checks (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  task_id UUID NOT NULL REFERENCES tasks(id),
  checked_date DATE NOT NULL,
  checked_time TIMESTAMP NOT NULL,
  was_on_time BOOLEAN,               -- Checked within window?
  status VARCHAR(50),                -- 'completed', 'missed', 'skipped'
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Voice Settings Table

```sql
CREATE TABLE voice_settings (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES users(id),
  voice_type VARCHAR(50),            -- 'male', 'female', 'robotic', 'natural'
  language VARCHAR(10) DEFAULT 'en', -- 'en', 'ne'
  volume INT DEFAULT 80,             -- 0-100
  speed VARCHAR(50) DEFAULT 'normal',-- 'slow', 'normal', 'fast'
  pitch VARCHAR(50) DEFAULT 'normal', -- 'low', 'normal', 'high'
  tts_enabled BOOLEAN DEFAULT TRUE,
  notification_tts BOOLEAN DEFAULT TRUE,
  checklist_tts BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Task Categories Table

```sql
CREATE TABLE task_categories (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  name VARCHAR(100) NOT NULL,        -- 'Morning', 'Work', 'Evening', custom
  color VARCHAR(10),
  icon VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Analytics Table

```sql
CREATE TABLE analytics (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  date DATE NOT NULL,
  total_tasks INT,
  completed_tasks INT,
  missed_tasks INT,
  streak_count INT,
  weekly_completion_rate FLOAT,
  monthly_completion_rate FLOAT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🔐 Authentication & Security

- **JWT Tokens**: Access + Refresh tokens
- **Password Hashing**: bcrypt (cost factor 12)
- **CORS**: Configured for web/mobile origins
- **Rate Limiting**: 100 requests/minute per IP
- **HTTPS**: Enforced in production
- **Token Expiry**:
  - Access: 15 minutes
  - Refresh: 7 days

---

## 🔊 Audio Engine Flow

```
User Action (Check Task)
         │
         ├─ Fetch VoiceSettings from DB
         │
         ├─ Build speech text: "You woke up"
         │
         ├─ Platform Detection
         │  ├─ Web: Use window.speechSynthesis
         │  └─ Mobile: Use Expo.Speech
         │
         ├─ Apply Settings
         │  ├─ Voice (system voice selection)
         │  ├─ Speed (slow/normal/fast → rate)
         │  ├─ Pitch (low/normal/high)
         │  ├─ Volume (0-100%)
         │  └─ Language (en/ne)
         │
         └─ Speak & Log
            └─ Save to analytics
```

---

## ⏰ Time-Lock Mechanics

```
Task with window 6:00 AM - 8:00 AM
         │
         ├─ Current Time < 6:00 AM
         │  └─ Status: LOCKED (before window)
         │
         ├─ 6:00 AM ≤ Current Time ≤ 8:00 AM
         │  └─ Status: OPEN (can check)
         │
         └─ Current Time > 8:00 AM
            └─ Status: MISSED (permanently locked)

Backend enforces:
• Reject check requests outside window
• Mark missed tasks after window closes
• Daily reset at midnight (UTC or user's TZ)
```

---

## 📊 API Endpoints Overview

### Authentication

- `POST /api/auth/register` - Create user
- `POST /api/auth/login` - Get tokens
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Invalidate tokens

### Tasks

- `GET /api/tasks` - List today's tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task
- `POST /api/tasks/{id}/check` - Check/complete task
- `GET /api/tasks/{id}/history` - Task history

### Voice Settings

- `GET /api/settings/audio` - Get user's audio prefs
- `PUT /api/settings/audio` - Update audio prefs
- `GET /api/settings/audio/voices` - Available voices

### Analytics

- `GET /api/analytics/today` - Today's stats
- `GET /api/analytics/weekly` - Weekly graph data
- `GET /api/analytics/monthly` - Monthly stats
- `GET /api/analytics/streak` - Streak info

### WebSocket

- `WS /ws/tasks/realtime` - Real-time task updates
- `WS /ws/notifications` - Real-time alerts

---

## 🚀 Microservices

### Notification Service

- Runs on APScheduler
- Checks task windows every minute
- Sends alerts 5 min before, at start, at end
- Can trigger TTS notifications
- Stores event logs

### Analytics Service

- Processes task check events
- Calculates daily stats, streaks, completion rates
- Updates analytics table nightly
- Generates reports

### Audio Service

- Optional: Cloud TTS integration (Google Cloud, AWS Polly)
- Pre-generates audio files for common tasks
- Caches audio in S3
- API: `/api/audio/generate` for on-demand TTS

---

## 🛠️ Tech Stack Summary

| Layer               | Technology                                       |
| ------------------- | ------------------------------------------------ |
| **Frontend Web**    | React 18, Vite, Axios, Context API               |
| **Frontend Mobile** | React Native, Expo, Expo Speech, AsyncStorage    |
| **Backend**         | FastAPI, SQLAlchemy, Alembic                     |
| **Database**        | PostgreSQL 14+                                   |
| **Cache/Session**   | Redis                                            |
| **Task Queue**      | Celery + Redis or APScheduler                    |
| **Authentication**  | JWT (PyJWT)                                      |
| **Audio**           | Web Speech API, Expo.Speech, optional Google TTS |
| **Deployment**      | Docker, Docker Compose, Nginx, Gunicorn          |

---

## 📝 Next Steps

1. **Backend Implementation** → Models, services, API routes
2. **Web App** → React components, TTS integration
3. **Mobile App** → React Native setup, Expo Speech
4. **Microservices** → Notification scheduler, analytics
5. **Deployment** → Docker, cloud hosting (AWS/GCP/Azure)
