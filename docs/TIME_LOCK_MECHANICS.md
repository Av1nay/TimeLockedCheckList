# Time-Lock Mechanics Documentation

## Core Concept

Time-locked tasks can **only be checked within a specific time window**. Outside that window, the task is either **locked** (before) or **missed** (after).

---

## Task States

### 1. LOCKED

**When:** Current time < task start_time

**Behavior:**

- Task cannot be checked
- UI shows countdown to window open
- Example: Task window is 6:00 AM - 8:00 AM, current time is 5:45 AM
- Status: LOCKED

**API Response:**

```json
{
  "status": "locked",
  "message": "Task window opens in 15 minutes",
  "time_until_window_opens": 900 // seconds
}
```

### 2. OPEN

**When:** start_time ≤ Current time ≤ end_time

**Behavior:**

- Task CAN be checked/completed
- User can mark task as done
- Timer shows when window closes
- Example: Current time is 6:30 AM
- Status: OPEN

**API Response:**

```json
{
  "status": "open",
  "message": "Task window is open - check now!",
  "time_until_window_closes": 5400 // 90 min remaining
}
```

### 3. MISSED

**When:** Current time > end_time AND task not completed

**Behavior:**

- Task CANNOT be checked
- Marked as missed automatically
- User cannot change status
- Example: Current time is 8:30 AM, window was 6-8 AM
- Status: MISSED

**API Response:**

```json
{
  "status": "missed",
  "message": "Task window has closed. Task marked as missed.",
  "was_on_time": false
}
```

### 4. COMPLETED

**When:** Task was checked during open window

**Behavior:**

- Task is done
- Cannot be re-checked
- Marked "on-time" if within window
- Example: User checked at 7:15 AM (within 6-8 window)
- Status: COMPLETED

**API Response:**

```json
{
  "status": "completed",
  "message": "Task completed successfully",
  "was_on_time": true,
  "completed_at": "2024-01-15T07:15:00Z"
}
```

### 5. SKIPPED

**When:** User manually skips task

**Behavior:**

- Task marked as skipped (not completed)
- Cannot be unchecked
- Optional reason can be provided

**API Response:**

```json
{
  "status": "skipped",
  "message": "Task skipped",
  "skip_reason": "Not feeling well today"
}
```

---

## Time-Lock Enforcement Rules

### Rule 1: Window Boundaries

```
If task.start_time ≤ current_time ≤ task.end_time:
    → Task is OPEN (can be checked)
Else:
    → Task is LOCKED or MISSED
```

### Rule 2: No Retroactive Checking

Once the window closes, task **cannot** be marked as completed, even if user clicks the button.

**Example:**

- Task window: 6:00 AM - 8:00 AM
- Current time: 8:05 AM
- User clicks "Check" button
- **Result:** Error - "Task window has closed"

### Rule 3: No Grace Period

By default, there is **NO grace period**. Window closes exactly at end_time.

### Rule 4: Timezone Awareness

- Task times are stored as TIME type (no timezone)
- Comparison uses **user's configured timezone**
- System converts to user's TZ before checking

**Example:**

- User in EST (UTC-5)
- Task window: 06:00 - 08:00
- System converts: 06:00 EST = 11:00 UTC
- Compares current UTC time against window

### Rule 5: Daily Reset

Every day at midnight (user's timezone), tasks reset:

```
On daily_reset (midnight):
    For each task where is_daily_repeating = True:
        - Set is_completed_today = False
        - Set completed_at = NULL
        - Set is_skipped = False
        - Set skip_reason = NULL
```

---

## Backend Enforcement

### Time-Lock Check Flow

```python
def check_task(task_id, user_id, current_time):
    task = get_task(task_id, user_id)
    current_time_only = current_time.time()  # Extract time

    # Already completed?
    if task.is_completed_today:
        return Error("Task already completed")

    # Window not opened yet?
    if current_time_only < task.start_time:
        return Error("Task window not open yet")

    # Window still open?
    was_on_time = (current_time_only <= task.end_time)

    if not was_on_time:
        return Error("Task window has closed - task marked as missed")

    # Mark complete
    task.is_completed_today = True
    task.completed_at = current_time

    # Record in history
    TaskCheck.create(
        user_id=user_id,
        task_id=task_id,
        checked_date=current_time.date(),
        checked_time=current_time,
        was_on_time=True,
        status="completed"
    )

    return Success("Task completed")
```

---

## API Endpoints

### Check Task (with time-lock enforcement)

```
POST /api/v1/tasks/{task_id}/check
Authorization: Bearer {token}

Request:
{
  "notes": "Optional notes"
}

Response (Success):
{
  "task_id": "uuid",
  "status": "completed",
  "was_on_time": true,
  "timestamp": "2024-01-15T07:15:00Z",
  "message": "Task completed successfully"
}

Response (Outside Window):
{
  "detail": "Task window has closed - task marked as missed",
  "error_code": "TASK_WINDOW_CLOSED"
}
```

### Get Task Status

```
GET /api/v1/tasks/{task_id}/status
Authorization: Bearer {token}

Response:
{
  "id": "uuid",
  "title": "Morning Workout",
  "status": "open",
  "start_time": "06:00:00",
  "end_time": "08:00:00",
  "time_until_window_closes": 5400,  // seconds
  "is_completed_today": false,
  "is_skipped": false
}
```

### Skip Task

```
POST /api/v1/tasks/{task_id}/skip
Authorization: Bearer {token}

Request:
{
  "reason": "Not feeling well"
}

Response:
{
  "task_id": "uuid",
  "status": "skipped",
  "skip_reason": "Not feeling well"
}
```

---

## Frontend Implementation

### Status Display

```jsx
function TaskCard({ task, currentTime }) {
  const status = getTaskStatus(task, currentTime);

  if (status === "locked") {
    return <div className="locked">⏳ Locked - opens at {task.start_time}</div>;
  }

  if (status === "open") {
    return (
      <div className="open">
        ✅ Open
        <button onClick={checkTask}>Check Now</button>
      </div>
    );
  }

  if (status === "completed") {
    return <div className="completed">✓ Completed</div>;
  }

  if (status === "missed") {
    return <div className="missed">✗ Missed</div>;
  }

  return null;
}
```

### Time Countdown

```jsx
function TaskCountdown({ task, currentTime }) {
  const [countdown, setCountdown] = useState(null);

  useEffect(() => {
    const status = getTaskStatus(task, currentTime);

    if (status === "locked") {
      const seconds = getSecondsUntil(task.start_time, currentTime);
      setCountdown(`Opens in ${formatTime(seconds)}`);
    } else if (status === "open") {
      const seconds = getSecondsUntil(task.end_time, currentTime);
      setCountdown(`Closes in ${formatTime(seconds)}`);
    }
  }, [task, currentTime]);

  return <div>{countdown}</div>;
}
```

---

## Notification Integration

### Notification Scheduler

The notification service monitors windows and sends alerts:

**5 minutes before task:**

```
Title: "Task starting soon"
Body: "Your task 'Morning Workout' starts in 5 minutes"
TTS: If enabled - speak the message
```

**When task starts:**

```
Title: "Task active"
Body: "Task 'Morning Workout' is now active"
TTS: If enabled - speak the message
```

**5 minutes before closing:**

```
Title: "Task closing soon"
Body: "Your task 'Morning Workout' closes in 5 minutes"
TTS: If enabled - speak the message
```

---

## Examples

### Example 1: Morning Routine Task

```
Task: "Breakfast"
Window: 7:00 AM - 8:00 AM
User Timezone: EST

Timeline:
6:30 AM → Status: LOCKED ("Breakfast opens in 30 min")
7:15 AM → Status: OPEN ("Breakfast - check now!")
         User clicks "Check" → ✓ COMPLETED (on-time)
8:30 AM → Status: MISSED (if not completed by 8:00 AM)
```

### Example 2: Task Missed

```
Task: "Gym Session"
Window: 5:00 PM - 6:00 PM

Timeline:
4:55 PM → Status: LOCKED
5:30 PM → Status: OPEN
6:05 PM → Status: MISSED (window closed, not completed)
        → Notification sent: "Gym Session marked as missed"
        → History recorded with was_on_time=False
```

### Example 3: Task Reset

```
Task: "Evening Meditation"
Daily: Yes
Window: 8:00 PM - 9:00 PM

Day 1:
8:30 PM → User completes task ✓
         is_completed_today = True

Midnight (Day 2):
12:00 AM → Daily reset triggered
          is_completed_today = False
          is_skipped = False

Day 2:
8:30 PM → Task appears open again (can be completed)
```
