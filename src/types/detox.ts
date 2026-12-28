export type NavSection =
  | 'home'
  | 'research'
  | 'blocking'
  | 'detox'
  | 'analytics'
  | 'atlas';

export type FrictionMode = 'gentle' | 'timed' | 'hard';
export type OverrideMethod = 'pin' | 'phrase' | 'delay';
export type AppCategory = 'Social' | 'Short Video' | 'News' | 'Messaging' | 'Shopping' | 'Games';
export type AmbientSound = 'silence' | 'rain' | 'forest' | 'delta' | 'brown';
export type DetoxToolId = 'delay' | 'breathing' | 'urge' | 'intention' | 'grayscale';

export interface ManagedApp {
  id: string;
  name: string;
  category: AppCategory;
  baselineMinutes: number;
  dailyCapMinutes: number;
  openCap: number;
  opensToday: number;
  usedTodayMinutes: number;
  shielded: boolean;
  mode: FrictionMode;
  packageName?: string;
}

export interface BlockedDomain {
  id: string;
  host: string;
  note: string;
  active: boolean;
}

export interface FrictionConfig {
  baseWaitSeconds: number;
  incrementPerOpenSeconds: number;
  cooldownMinutes: number;
  maxMinutesPerOpen: number;
  requireIntentionPrompt: boolean;
  requireBreathingBeforeOpen: boolean;
  customPromptMessage: string;
  activePresetName: string;
}

export interface ScheduleRule {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  days: number[]; // 0=Mon .. 6=Sun
  mode: FrictionMode;
  active: boolean;
  description: string;
}

export interface BedtimeConfig {
  enabled: boolean;
  sunsetStart: string;
  morningRelease: string;
  grayscaleLeadMinutes: number;
  allowCallsAndAlarms: boolean;
  sunsetDimming?: boolean;
  sunsetMonochrome?: boolean;
  previewSunsetNow?: boolean;
}

export interface StrictLockState {
  active: boolean;
  lockedUntil: number | null;
  preventEdits: boolean;
  preventDelete: boolean;
  overrideMethod: OverrideMethod;
  pin: string;
  phrase: string;
  delaySeconds: number;
}

export interface FocusSessionLog {
  id: string;
  label: string;
  durationMinutes: number;
  completedAt: number;
  blocksDeflected: number;
  mood: number; // 1..5
  ambient: AmbientSound;
}

export interface InterceptLog {
  id: string;
  appName: string;
  technique: string;
  outcome: 'dismissed' | 'continued';
  waitSeconds: number;
  timestamp: number;
  trigger?: string;
  note?: string;
  offlineSwap?: string;
}

export interface DailyMetricPoint {
  label: string;
  screenMinutes: number;
  focusMinutes: number;
  pickups: number;
  mood: number;
}

export interface DetoxState {
  theme: 'light' | 'dark';
  dailyGoalMinutes: number;
  streakDays: number;
  graceDaysRemaining: number;
  apps: ManagedApp[];
  domains: BlockedDomain[];
  friction: FrictionConfig;
  schedules: ScheduleRule[];
  bedtime: BedtimeConfig;
  strictLock: StrictLockState;
  sessions: FocusSessionLog[];
  intercepts: InterceptLog[];
  dailySeries: DailyMetricPoint[];
  heatmap: number[][]; // 6 rows (time bands) x 7 cols (Mon..Sun)
}
