/\*\*

- Microservices Configuration
  \*/

# Notification Service

Runs scheduled jobs to check task windows and send alerts.

**Tech Stack:** APScheduler, FastAPI (async)

**Responsibilities:**

- Monitor task windows every minute
- Send alerts 5 min before task starts
- Send alert when task starts
- Send alert 5 min before task ends
- Mark tasks as missed after window closes

**Database Access:** Read tasks, voice_settings; write notifications table

**API Endpoints:**

- POST `/notify/alert` - Send alert to user
- GET `/notifications/history` - Get notification history

---

# Analytics Service

Processes task completion data and generates insights.

**Tech Stack:** Celery, Redis, or APScheduler

**Responsibilities:**

- Calculate daily completion rates
- Track streaks (consecutive 100% days)
- Generate weekly/monthly reports
- Update analytics table nightly

**Triggers:**

- Nightly: Process day's task checks → calculate stats
- On task check: Update running analytics
- Weekly: Generate summary reports

---

# Audio Service

Handles TTS generation and optional cloud TTS integration.

**Tech Stack:** FastAPI, Optional (Google Cloud TTS, AWS Polly)

**Responsibilities:**

- Expose TTS API: `/audio/generate`
- Cache generated audio in S3
- Provide voice/language options
- Test audio with settings

**Optional Cloud Integration:**

- Google Cloud Text-to-Speech API
- AWS Polly
- Azure Text-to-Speech

---

# Email/Queue Service

Handles email notifications and background tasks.

**Tech Stack:** Celery, Redis, SMTP

**Responsibilities:**

- Queue email notifications
- Send daily digests
- Send weekly summaries
- Handle password reset emails
