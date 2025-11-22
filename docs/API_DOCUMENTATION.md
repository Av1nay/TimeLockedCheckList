# API Documentation

## Base URL

```
http://localhost:8000/api/v1
```

## Authentication

All endpoints (except `/auth/*`) require Bearer token:

```
Authorization: Bearer {access_token}
```

---

## Authentication Endpoints

### Register User

```
POST /auth/register
Content-Type: application/json

Request:
{
  "email": "user@example.com",
  "username": "johnsmith",
  "password": "SecurePass123!",
  "full_name": "John Smith"
}

Response (201):
{
  "access_token": "eyJ0eXAi...",
  "refresh_token": "eyJ0eXAi...",
  "token_type": "bearer"
}

Errors:
- 400: Email or username already registered
- 422: Validation error
```

### Login

```
POST /auth/login
Content-Type: application/json

Request:
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

Response (200):
{
  "access_token": "eyJ0eXAi...",
  "refresh_token": "eyJ0eXAi...",
  "token_type": "bearer"
}

Errors:
- 401: Invalid credentials
- 404: User not found
```

### Refresh Token

```
POST /auth/refresh
Content-Type: application/json

Request:
{
  "refresh_token": "eyJ0eXAi..."
}

Response (200):
{
  "access_token": "eyJ0eXAi...",
  "token_type": "bearer"
}

Errors:
- 401: Invalid or expired refresh token
```

### Logout

```
POST /auth/logout
Authorization: Bearer {access_token}

Response (200):
{
  "message": "Successfully logged out"
}
```

---

## Task Endpoints

### List User's Tasks

```
GET /tasks
Authorization: Bearer {access_token}

Response (200):
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "title": "Morning Workout",
    "description": "30 min cardio",
    "start_time": "06:00:00",
    "end_time": "07:00:00",
    "is_completed_today": false,
    "is_skipped": false,
    "completed_at": null,
    "category_id": "uuid",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
]
```

### Get Task Details

```
GET /tasks/{task_id}
Authorization: Bearer {access_token}

Response (200):
{
  "id": "uuid",
  "title": "Morning Workout",
  "description": "30 min cardio",
  "start_time": "06:00:00",
  "end_time": "07:00:00",
  "is_completed_today": false,
  "is_skipped": false,
  "completed_at": null,
  "category_id": "uuid",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}

Errors:
- 404: Task not found
- 403: Not authorized to view this task
```

### Create Task

```
POST /tasks
Authorization: Bearer {access_token}
Content-Type: application/json

Request:
{
  "title": "Evening Meditation",
  "description": "20 min meditation",
  "start_time": "20:00:00",
  "end_time": "21:00:00",
  "category_id": "uuid",
  "is_daily_repeating": true
}

Response (201):
{
  "id": "uuid",
  "user_id": "uuid",
  "title": "Evening Meditation",
  "description": "20 min meditation",
  "start_time": "20:00:00",
  "end_time": "21:00:00",
  "is_completed_today": false,
  "is_skipped": false,
  "category_id": "uuid",
  "is_daily_repeating": true,
  "created_at": "2024-01-15T00:00:00Z",
  "updated_at": "2024-01-15T00:00:00Z"
}

Errors:
- 400: Invalid time window (start >= end)
- 422: Validation error
```

### Update Task

```
PUT /tasks/{task_id}
Authorization: Bearer {access_token}
Content-Type: application/json

Request:
{
  "title": "Updated Title",
  "start_time": "06:30:00",
  "end_time": "07:30:00"
}

Response (200):
{
  "id": "uuid",
  "title": "Updated Title",
  "start_time": "06:30:00",
  "end_time": "07:30:00",
  ...
}

Errors:
- 404: Task not found
- 403: Not authorized
```

### Delete Task

```
DELETE /tasks/{task_id}
Authorization: Bearer {access_token}

Response (204): No content

Errors:
- 404: Task not found
- 403: Not authorized
```

### Check/Complete Task (Time-Lock Enforced)

```
POST /tasks/{task_id}/check
Authorization: Bearer {access_token}
Content-Type: application/json

Request:
{
  "notes": "Completed early"
}

Response (200):
{
  "task_id": "uuid",
  "status": "completed",
  "was_on_time": true,
  "timestamp": "2024-01-15T06:30:00Z",
  "message": "Task completed successfully"
}

Errors:
- 400: Task window not open yet (LOCKED)
- 400: Task window has closed (MISSED)
- 400: Task already completed
- 404: Task not found
```

### Skip Task

```
POST /tasks/{task_id}/skip
Authorization: Bearer {access_token}
Content-Type: application/json

Request:
{
  "reason": "Not feeling well"
}

Response (200):
{
  "task_id": "uuid",
  "status": "skipped",
  "skip_reason": "Not feeling well"
}
```

### Get Task History

```
GET /tasks/{task_id}/history?days=30
Authorization: Bearer {access_token}

Query Parameters:
- days: Number of days to retrieve (default: 30)

Response (200):
[
  {
    "date": "2024-01-15",
    "time": "2024-01-15T06:30:00Z",
    "status": "completed",
    "was_on_time": true,
    "notes": "Completed early"
  }
]
```

---

## Voice Settings Endpoints

### Get Audio Settings

```
GET /settings/audio
Authorization: Bearer {access_token}

Response (200):
{
  "id": "uuid",
  "user_id": "uuid",
  "voice_type": "natural",
  "language": "en",
  "volume": 80,
  "speed": "normal",
  "pitch": "normal",
  "tts_enabled": true,
  "notification_tts": true,
  "checklist_tts": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Update Audio Settings

```
PUT /settings/audio
Authorization: Bearer {access_token}
Content-Type: application/json

Request:
{
  "voice_type": "female",
  "speed": "fast",
  "volume": 90,
  "notification_tts": false
}

Response (200):
{
  "id": "uuid",
  "voice_type": "female",
  "speed": "fast",
  "volume": 90,
  "notification_tts": false,
  ...
}

Errors:
- 400: Invalid volume (not 0-100)
- 422: Validation error
```

### Get Available Voices

```
GET /settings/audio/voices
Authorization: Bearer {access_token}

Response (200):
{
  "voices": [
    {"id": "male", "label": "Male", "gender": "male"},
    {"id": "female", "label": "Female", "gender": "female"},
    {"id": "robotic", "label": "Robotic", "gender": null},
    {"id": "natural", "label": "Natural", "gender": null}
  ],
  "languages": ["en", "ne"],
  "speeds": ["slow", "normal", "fast"],
  "pitches": ["low", "normal", "high"]
}
```

### Test Audio

```
POST /settings/audio/test
Authorization: Bearer {access_token}
Content-Type: application/json

Request:
{
  "text": "You completed your morning workout",
  "voice_type": "female",
  "language": "en",
  "speed": "normal",
  "pitch": "normal",
  "volume": 80
}

Response (200):
{
  "status": "success",
  "message": "Audio test queued for playback"
}
```

---

## Analytics Endpoints

### Get Today's Stats

```
GET /analytics/today
Authorization: Bearer {access_token}

Response (200):
{
  "total_tasks": 5,
  "completed_tasks": 3,
  "missed_tasks": 1,
  "skipped_tasks": 1,
  "completion_rate": 0.6,
  "date": "2024-01-15"
}
```

### Get Weekly Stats

```
GET /analytics/weekly
Authorization: Bearer {access_token}

Response (200):
{
  "2024-01-15": {"completed": 3, "total": 5, "rate": 0.6},
  "2024-01-14": {"completed": 5, "total": 5, "rate": 1.0},
  "2024-01-13": {"completed": 4, "total": 5, "rate": 0.8},
  ...
}
```

### Get Monthly Stats

```
GET /analytics/monthly?year=2024&month=1
Authorization: Bearer {access_token}

Query Parameters:
- year: Year (default: current)
- month: Month 1-12 (default: current)

Response (200):
{
  "year": 2024,
  "month": 1,
  "days_tracked": 15,
  "total_tasks": 75,
  "total_completed": 65,
  "completion_rate": 0.867
}
```

### Get Streak Info

```
GET /analytics/streak
Authorization: Bearer {access_token}

Response (200):
{
  "current_streak": 7,
  "best_streak": 14,
  "last_completion_date": "2024-01-15"
}
```

### Get History

```
GET /analytics/history?days=30
Authorization: Bearer {access_token}

Query Parameters:
- days: Number of days (default: 30)

Response (200):
[
  {
    "date": "2024-01-15",
    "completed": 3,
    "total": 5,
    "rate": 0.6
  }
]
```

---

## Error Responses

### Standard Error Format

```json
{
  "detail": "Error message",
  "error_code": "ERROR_CODE",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Common Status Codes

- **200**: OK
- **201**: Created
- **204**: No Content
- **400**: Bad Request
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **422**: Validation Error
- **500**: Server Error

---

## Rate Limiting

Default limits:

- 100 requests per minute per IP
- 5 login attempts per minute

Headers returned:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705334400
```
