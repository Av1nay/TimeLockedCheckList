# Database Schema Documentation

## Tables

### Users

Store user account information

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(255) UNIQUE NOT NULL,
  hashed_password VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  timezone VARCHAR(50) DEFAULT 'UTC',
  profile_picture TEXT,
  bio TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  is_email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_is_active ON users(is_active);
```

### Tasks

Daily repeating tasks with time-lock enforcement

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES task_categories(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_completed_today BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  is_skipped BOOLEAN DEFAULT FALSE,
  skip_reason VARCHAR(255),
  is_daily_repeating BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_completed ON tasks(is_completed_today);
```

### Task Categories

Categories for organizing tasks (Morning, Work, Evening, Custom)

```sql
CREATE TABLE task_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(10),
  icon VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_task_categories_user_id ON task_categories(user_id);
```

### Task Checks

History of task completions

```sql
CREATE TABLE task_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  checked_date DATE NOT NULL,
  checked_time TIMESTAMP NOT NULL,
  was_on_time BOOLEAN,
  status VARCHAR(50) NOT NULL,  -- 'completed', 'missed', 'skipped'
  notes TEXT,
  time_zone VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_task_checks_user_id ON task_checks(user_id);
CREATE INDEX idx_task_checks_date ON task_checks(checked_date);
```

### Voice Settings

User's TTS preferences

```sql
CREATE TABLE voice_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  voice_type VARCHAR(50) DEFAULT 'natural',
  language VARCHAR(10) DEFAULT 'en',
  volume INT DEFAULT 80,
  speed VARCHAR(50) DEFAULT 'normal',
  pitch VARCHAR(50) DEFAULT 'normal',
  tts_enabled BOOLEAN DEFAULT TRUE,
  notification_tts BOOLEAN DEFAULT TRUE,
  checklist_tts BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Analytics

Daily analytics snapshots

```sql
CREATE TABLE analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_tasks INT DEFAULT 0,
  completed_tasks INT DEFAULT 0,
  missed_tasks INT DEFAULT 0,
  skipped_tasks INT DEFAULT 0,
  daily_completion_rate FLOAT DEFAULT 0.0,
  current_streak_days INT DEFAULT 0,
  best_streak_days INT DEFAULT 0,
  weekly_completion_rate FLOAT DEFAULT 0.0,
  monthly_completion_rate FLOAT DEFAULT 0.0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_analytics_user_date ON analytics(user_id, date);
```

---

## Key Relationships

- **User** → **Tasks** (1-to-Many)
- **User** → **Task Categories** (1-to-Many)
- **User** → **Voice Settings** (1-to-1)
- **User** → **Analytics** (1-to-Many)
- **Task** → **Task Checks** (1-to-Many)
- **Task Category** → **Tasks** (1-to-Many)

---

## Migration Management

Use Alembic for schema changes:

```bash
# Create new migration
alembic revision --autogenerate -m "Description of change"

# Apply migrations
alembic upgrade head

# Rollback last migration
alembic downgrade -1
```

---

## Performance Optimization

### Indexes

Indexes are created on frequently queried columns:

- `users.email` - Login queries
- `tasks.user_id` - Fetch tasks by user
- `tasks.is_completed_today` - Status filters
- `task_checks.user_id, date` - History queries
- `analytics.user_id, date` - Analytics lookups

### Partitioning (Optional)

For high-volume applications, consider partitioning:

- `task_checks` by month
- `analytics` by month or quarter
