# Voice Settings and Audio Guide

## User Audio Preferences

Users can customize their Text-to-Speech experience with the following settings:

### Settings Available

| Setting              | Options                        | Default | Description                                        |
| -------------------- | ------------------------------ | ------- | -------------------------------------------------- |
| **Voice Type**       | male, female, robotic, natural | natural | Select voice characteristics                       |
| **Language**         | en, ne (Nepali)                | en      | Speech language                                    |
| **Speed**            | slow, normal, fast             | normal  | Speech rate (0.7x to 1.5x)                         |
| **Pitch**            | low, normal, high              | normal  | Voice pitch (0.7 to 1.3)                           |
| **Volume**           | 0-100                          | 80      | Output volume percentage                           |
| **TTS Enabled**      | true/false                     | true    | Master toggle for TTS                              |
| **Notification TTS** | true/false                     | true    | Speak alerts ("Task starts in 5 min")              |
| **Checklist TTS**    | true/false                     | true    | Speak on task completion ("You completed Workout") |

---

## API Endpoints

### Get User's Audio Settings

```
GET /api/v1/settings/audio
Authorization: Bearer {access_token}

Response:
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
PUT /api/v1/settings/audio
Authorization: Bearer {access_token}
Content-Type: application/json

Request:
{
  "voice_type": "female",
  "speed": "fast",
  "volume": 90,
  "notification_tts": true
}

Response:
{
  "id": "uuid",
  "user_id": "uuid",
  "voice_type": "female",
  "language": "en",
  "volume": 90,
  "speed": "fast",
  "pitch": "normal",
  "tts_enabled": true,
  "notification_tts": true,
  "checklist_tts": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-02T00:00:00Z"
}
```

### Get Available Voices and Options

```
GET /api/v1/settings/audio/voices
Authorization: Bearer {access_token}

Response:
{
  "voices": [
    {
      "id": "male",
      "label": "Male",
      "gender": "male"
    },
    {
      "id": "female",
      "label": "Female",
      "gender": "female"
    },
    {
      "id": "robotic",
      "label": "Robotic",
      "gender": null
    },
    {
      "id": "natural",
      "label": "Natural",
      "gender": null
    }
  ],
  "languages": ["en", "ne"],
  "speeds": ["slow", "normal", "fast"],
  "pitches": ["low", "normal", "high"]
}
```

### Test Audio Settings

```
POST /api/v1/settings/audio/test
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

Response:
{
  "status": "success",
  "message": "Audio test queued for playback"
}
```

---

## Frontend Implementation

### React Hook Example

```jsx
import useTTS from "../hooks/useTTS";
import settingsAPI from "../api/settings";

function TaskCheckButton({ taskId, taskTitle }) {
  const { speak } = useTTS();
  const [audioSettings, setAudioSettings] = useState(null);

  useEffect(() => {
    settingsAPI.getAudioSettings().then(setAudioSettings);
  }, []);

  const handleCheckTask = async () => {
    // Check task
    const result = await tasksAPI.checkTask(taskId, null);

    // Speak confirmation if enabled
    if (audioSettings?.checklist_tts && audioSettings?.tts_enabled) {
      const text = `You completed ${taskTitle}`;
      await speak(text, {
        voiceType: audioSettings.voice_type,
        language: audioSettings.language,
        speed: audioSettings.speed,
        pitch: audioSettings.pitch,
        volume: audioSettings.volume,
      });
    }
  };

  return <button onClick={handleCheckTask}>Check Task</button>;
}
```

### Mobile Implementation (React Native)

```jsx
import ttsEngine from "../services/ttsEngine";
import storageService from "../services/storageService";

async function handleCheckTask(taskId, taskTitle) {
  // Check task
  const result = await tasksAPI.checkTask(taskId, null);

  // Get saved audio settings
  const audioSettings = await storageService.getAudioSettings();

  // Speak confirmation if enabled
  if (audioSettings?.checklist_tts && audioSettings?.tts_enabled) {
    const text = `You completed ${taskTitle}`;
    await ttsEngine.speak(text, {
      speed: audioSettings.speed,
      pitch: audioSettings.pitch,
      volume: audioSettings.volume,
      language: audioSettings.language,
    });
  }
}
```

---

## Speech Synthesis Mapping

### Speed Values

- **slow**: 0.7x normal speed
- **normal**: 1.0x (default)
- **fast**: 1.5x normal speed

### Pitch Values

- **low**: 0.7 to 0.8 (deeper voice)
- **normal**: 1.0 (default)
- **high**: 1.2 to 1.3 (higher voice)

### Volume Values

- Range: 0-100
- Maps to: 0.0-1.0 internal scale
- Default: 80 (0.8 internal)

### Language Support

- **en**: English (default)
- **ne**: Nepali (optional expansion)

---

## Voice Platform Specifics

### Web (Browser Speech Synthesis API)

```javascript
const utterance = new SpeechSynthesisUtterance(text);
utterance.rate = 1.0; // speed
utterance.pitch = 1.0; // pitch
utterance.volume = 0.8; // volume (0.0-1.0)
utterance.lang = "en-US"; // language
utterance.voice = voices[0]; // voice selection

window.speechSynthesis.speak(utterance);
```

### Mobile (Expo Speech)

```javascript
await Speech.speak(text, {
  language: "en-US",
  rate: 1.0, // speed
  pitch: 1.0, // pitch
  volume: 0.8, // volume (0.0-1.0)
  onDone: () => {},
  onError: () => {},
});
```

---

## Alert Announcements

When tasks trigger alerts, the system speaks:

### Before Task (5 min alert)

```
"Your task '<task_title>' starts in 5 minutes"
```

### Task Started

```
"Task '<task_title>' is now active"
```

### Task Closing (5 min before end)

```
"Task '<task_title>' closes in 5 minutes"
```

### Task Missed

```
"Task '<task_title>' has closed and was not completed"
```

### Task Completed

```
"You completed <task_title>"
```

All announcements use user's configured voice settings.
