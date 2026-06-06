export interface MoodRecord {
  id: string;
  timestamp: number;
  time: string;
  emotion: string;
  emotion_emoji: string;
  fatigue_level: number;
  confidence: number;
  suggestion: string;
  status: string;
  badge: string;
  badgeClass: string;
  diary?: string;
  tags?: string[];
  triggers?: string[];
  isAutoDetected?: boolean;
}

export interface HealthData {
  sleep: number;
  steps: number;
  water: number;
  mindfulness: number;
}

export interface CameraConfig {
  quality: number;
  allowEditing: boolean;
  resultType: string;
  width?: number;
  height?: number;
  facingMode?: string;
}

export interface EmotionTrend {
  date: string;
  emotion: string;
  emotionScore: number;
  fatigueLevel: number;
  count: number;
}

export interface EmotionDistribution {
  emotion: string;
  count: number;
  percentage: number;
  color: string;
}

export interface MoodReminder {
  id: string;
  type: 'fatigue' | 'negative_emotion' | 'positive_streak';
  message: string;
  timestamp: number;
  read: boolean;
}

export interface PersonalizedSuggestion {
  emotion: string;
  suggestions: string[];
  activities: string[];
  music?: string[];
}

export type MonitorMode = 'manual' | 'auto' | 'focus';

export type MonitorStatus = 'idle' | 'monitoring' | 'paused' | 'error';

export interface MonitorSettings {
  mode: MonitorMode;
  interval: number;
  timeRangeStart: string;
  timeRangeEnd: string;
  enableTimeRange: boolean;
  retryOnFailure: boolean;
  maxRetries: number;
  silentMode: boolean;
  wifiOnly: boolean;
}

export interface MonitorState {
  status: MonitorStatus;
  isActive: boolean;
  currentMode: MonitorMode;
  nextDetectionTime: number | null;
  lastDetectionTime: number | null;
  todayDetectionCount: number;
  errorMessage?: string;
}

export interface MonitorStats {
  todayCount: number;
  averageEmotion: string;
  averageEmotionEmoji: string;
  averageFatigue: number;
  emotionTrend: 'up' | 'down' | 'stable';
}
