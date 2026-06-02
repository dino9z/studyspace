export type RoomTheme = 'rainy' | 'cafe' | 'night' | 'zen';

export interface RoomMeta {
  theme: RoomTheme;
  maxCapacity: number;
  ownerId: string;
  createdAt: number;
  /** Direct HTTPS link to image, GIF, or video (mp4/webm). */
  backgroundUrl?: string | null;
}

export interface RoomMember {
  name: string;
  color: string;
  joinedAt: number;
  online?: boolean;
  canShare?: boolean;
}

export interface ChatMessage {
  id: string;
  text: string;
  name: string;
  color: string;
  timestamp: number;
  type?: 'user' | 'system';
}

export interface ShareState {
  sharerId: string;
  sharerName: string;
}

export interface SessionUser {
  uid: string;
  displayName: string;
  color: string;
}

export interface PomodoroSettings {
  focusMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
}

export type PomodoroPhase = 'idle' | 'focus' | 'break' | 'longBreak';

export interface PomodoroPersisted {
  phase: PomodoroPhase;
  remainingMs: number;
  completedPomodoros: number;
  cycleCount: number;
  settings: PomodoroSettings;
  running: boolean;
  startedAt: number | null;
}
