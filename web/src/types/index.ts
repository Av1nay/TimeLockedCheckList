/**
 * TypeScript type definitions for the Time-Locked Daily Checklist App
 * These types match the backend Pydantic schemas
 */

// ============================================================================
// User Types
// ============================================================================

export interface User {
    id: number;
    email: string;
    username: string;
    full_name: string | null;
    timezone: string;
    is_active: boolean;
    is_email_verified: boolean;
    created_at: string;
    updated_at: string;
}

export interface UserCreate {
    email: string;
    username: string;
    password: string;
    full_name?: string;
}

export interface UserLogin {
    email: string;
    password: string;
}

// ============================================================================
// Authentication Types
// ============================================================================

export interface TokenResponse {
    access_token: string;
    refresh_token: string;
    token_type: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

// ============================================================================
// Task Types
// ============================================================================

export interface Task {
    id: number;
    user_id: number;
    title: string;
    description: string | null;
    start_time: string; // "HH:mm" format (e.g., "06:00")
    end_time: string; // "HH:mm" format (e.g., "08:00")
    category_id: number | null;
    is_completed_today: boolean;
    is_skipped: boolean;
    completed_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface TaskCreate {
    title: string;
    description?: string;
    start_time: string;
    end_time: string;
    category_id?: number;
    is_daily_repeating?: boolean;
}

export interface TaskUpdate {
    title?: string;
    description?: string;
    start_time?: string;
    end_time?: string;
    category_id?: number;
}

export type TaskStatus = 'locked' | 'open' | 'completed' | 'missed' | 'skipped';

export interface TaskStatusResponse {
    id: number;
    title: string;
    status: TaskStatus;
    is_completed_today: boolean;
    is_skipped: boolean;
    start_time: string;
    end_time: string;
    time_until_window_opens: number | null; // Seconds
    time_until_window_closes: number | null; // Seconds
    description: string | null;
}

export interface TaskCheckRequest {
    notes?: string;
}

export interface TaskCheckResponse {
    task_id: number;
    status: string;
    was_on_time: boolean;
    timestamp: string;
    message: string;
}

export interface TaskCategory {
    id: number;
    name: string;
    color: string | null;
    icon: string | null;
}

// ============================================================================
// Voice Settings Types
// ============================================================================

export type VoiceType = 'male' | 'female' | 'robotic' | 'natural';
export type VoiceLanguage = 'en' | 'ne';
export type VoiceSpeed = 'slow' | 'normal' | 'fast';
export type VoicePitch = 'low' | 'normal' | 'high';

export interface VoiceSettings {
    id: number;
    user_id: number;
    voice_type: VoiceType;
    language: VoiceLanguage;
    volume: number; // 0-100
    speed: VoiceSpeed;
    pitch: VoicePitch;
    tts_enabled: boolean;
    notification_tts: boolean;
    checklist_tts: boolean;
    created_at: string;
    updated_at: string;
}

export interface VoiceSettingsUpdate {
    voice_type?: VoiceType;
    language?: VoiceLanguage;
    volume?: number;
    speed?: VoiceSpeed;
    pitch?: VoicePitch;
    tts_enabled?: boolean;
    notification_tts?: boolean;
    checklist_tts?: boolean;
}

export interface VoiceOption {
    id: string;
    label: string;
    gender?: string;
}

// ============================================================================
// Analytics Types
// ============================================================================

export interface StreakData {
    current_streak: number;
    longest_streak: number;
    total_completions: number;
}

export interface DailyStats {
    date: string;
    total_tasks: number;
    completed_tasks: number;
    completion_rate: number;
}

export interface WeeklyStats {
    week_start: string;
    week_end: string;
    daily_stats: DailyStats[];
    average_completion_rate: number;
}

// ============================================================================
// UI State Types
// ============================================================================

export interface NotificationMessage {
    id: string;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
    timestamp: number;
}

export interface LoadingState {
    tasks: boolean;
    auth: boolean;
    voice: boolean;
    analytics: boolean;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiError {
    detail: string | { msg: string; type: string }[];
}

export interface ApiResponse<T> {
    data?: T;
    error?: ApiError;
    status: number;
}

// ============================================================================
// Context Types
// ============================================================================

export interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (userData: UserCreate) => Promise<void>;
    logout: () => Promise<void>;
    clearError: () => void;
}

export interface TaskContextType {
    tasks: Task[];
    loading: boolean;
    error: string | null;
    selectedTask: Task | null;
    fetchTasks: () => Promise<void>;
    createTask: (data: TaskCreate) => Promise<void>;
    updateTask: (id: number, data: TaskUpdate) => Promise<void>;
    deleteTask: (id: number) => Promise<void>;
    checkTask: (id: number, notes?: string) => Promise<void>;
    skipTask: (id: number) => Promise<void>;
    selectTask: (task: Task | null) => void;
    clearError: () => void;
}

export interface VoiceContextType {
    settings: VoiceSettings | null;
    loading: boolean;
    error: string | null;
    speak: (text: string) => Promise<void>;
    updateSettings: (settings: VoiceSettingsUpdate) => Promise<void>;
    testVoice: (text: string, settings?: Partial<VoiceSettings>) => Promise<void>;
    clearError: () => void;
}

// ============================================================================
// Component Props Types
// ============================================================================

export interface TaskCardProps {
    task: Task;
    status: TaskStatusResponse;
    onCheck: (id: number) => void;
    onSkip: (id: number) => void;
    onEdit: (task: Task) => void;
    onDelete: (id: number) => void;
}

export interface TaskFormProps {
    task?: Task;
    onSubmit: (data: TaskCreate | TaskUpdate) => void;
    onCancel: () => void;
}

export interface VoiceSettingsPanelProps {
    settings: VoiceSettings;
    onChange: (settings: VoiceSettingsUpdate) => void;
    onTest: (text: string) => void;
}
