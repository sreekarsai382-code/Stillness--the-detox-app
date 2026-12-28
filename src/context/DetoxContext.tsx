import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AmbientSound,
  AppCategory,
  BlockedDomain,
  BedtimeConfig,
  DetoxState,
  FrictionConfig,
  FrictionMode,
  ManagedApp,
  OverrideMethod,
  ScheduleRule,
} from '../types/detox';
import { App as CapacitorApp } from '@capacitor/app';
import { AppTeardown } from '../data/research';
import {
  AndroidPermissionStatus,
  consumePendingAndroidIntercepts,
  getAndroidPermissionStatus,
  inferAndroidPackage,
  isNativeAndroid,
  openAndroidPermissionSettings,
  syncRulesToAndroid,
} from '../utils/androidBridge';
import {
  ensureUserAccountDoc,
  loadCloudWorkspace,
  saveCloudWorkspace,
} from '../firebase';
import { useFirebaseAuth } from './FirebaseAuthContext';

const STORAGE_KEY = 'stillness_detox_workspace_v2';

function createInitialState(): DetoxState {
  const now = Date.now();
  return {
    theme: 'light',
    dailyGoalMinutes: 150,
    streakDays: 12,
    graceDaysRemaining: 2,
    apps: [
      {
        id: 'app-ig',
        name: 'Instagram',
        category: 'Social',
        baselineMinutes: 74,
        dailyCapMinutes: 25,
        openCap: 4,
        opensToday: 2,
        usedTodayMinutes: 14,
        shielded: true,
        mode: 'timed',
        packageName: 'com.instagram.android',
      },
      {
        id: 'app-tt',
        name: 'TikTok',
        category: 'Short Video',
        baselineMinutes: 62,
        dailyCapMinutes: 15,
        openCap: 3,
        opensToday: 1,
        usedTodayMinutes: 6,
        shielded: true,
        mode: 'hard',
        packageName: 'com.zhiliaoapp.musically',
      },
      {
        id: 'app-yt',
        name: 'YouTube',
        category: 'Short Video',
        baselineMinutes: 55,
        dailyCapMinutes: 35,
        openCap: 5,
        opensToday: 2,
        usedTodayMinutes: 18,
        shielded: true,
        mode: 'gentle',
        packageName: 'com.google.android.youtube',
      },
      {
        id: 'app-x',
        name: 'X / Twitter',
        category: 'News',
        baselineMinutes: 38,
        dailyCapMinutes: 20,
        openCap: 4,
        opensToday: 3,
        usedTodayMinutes: 15,
        shielded: true,
        mode: 'timed',
        packageName: 'com.twitter.android',
      },
      {
        id: 'app-reddit',
        name: 'Reddit',
        category: 'News',
        baselineMinutes: 32,
        dailyCapMinutes: 20,
        openCap: 3,
        opensToday: 1,
        usedTodayMinutes: 8,
        shielded: true,
        mode: 'gentle',
        packageName: 'com.reddit.frontpage',
      },
      {
        id: 'app-shop',
        name: 'Shopping Apps',
        category: 'Shopping',
        baselineMinutes: 19,
        dailyCapMinutes: 15,
        openCap: 2,
        opensToday: 0,
        usedTodayMinutes: 0,
        shielded: false,
        mode: 'gentle',
        packageName: '',
      },
      {
        id: 'app-games',
        name: 'Casual Games',
        category: 'Games',
        baselineMinutes: 28,
        dailyCapMinutes: 20,
        openCap: 2,
        opensToday: 0,
        usedTodayMinutes: 0,
        shielded: true,
        mode: 'timed',
        packageName: '',
      },
    ],
    domains: [
      { id: 'dom-1', host: 'instagram.com', note: 'Web feed loophole', active: true },
      { id: 'dom-2', host: 'youtube.com/shorts', note: 'Short-form embed strip', active: true },
      { id: 'dom-3', host: 'reddit.com', note: 'Late-night threads', active: true },
      { id: 'dom-4', host: 'x.com', note: 'Breaking news loop', active: true },
      { id: 'dom-5', host: 'news.ycombinator.com', note: 'Work-hours drift', active: false },
    ],
    friction: {
      baseWaitSeconds: 6,
      incrementPerOpenSeconds: 4,
      cooldownMinutes: 15,
      maxMinutesPerOpen: 7,
      requireIntentionPrompt: true,
      requireBreathingBeforeOpen: true,
      customPromptMessage: 'Take one slow breath. Did you actually mean to open this right now?',
      activePresetName: 'one sec — Breathing Pause',
    },
    schedules: [
      {
        id: 'sch-morning',
        name: 'Morning Quiet',
        startTime: '06:30',
        endTime: '08:30',
        days: [0, 1, 2, 3, 4, 5, 6],
        mode: 'hard',
        active: true,
        description: 'Keeps social feeds and news silent for the first waking hours.',
      },
      {
        id: 'sch-work',
        name: 'Deep Work Hours',
        startTime: '09:30',
        endTime: '12:30',
        days: [0, 1, 2, 3, 4],
        mode: 'hard',
        active: true,
        description: 'Weekday morning sanctuary for uninterrupted creative work.',
      },
      {
        id: 'sch-evening',
        name: 'Evening Unwind',
        startTime: '20:00',
        endTime: '22:00',
        days: [0, 1, 2, 3, 4],
        mode: 'timed',
        active: true,
        description: 'Softens attention loops before bedtime ramp-down begins.',
      },
    ],
    bedtime: {
      enabled: true,
      sunsetStart: '22:00',
      morningRelease: '06:30',
      grayscaleLeadMinutes: 30,
      allowCallsAndAlarms: true,
      sunsetDimming: true,
      sunsetMonochrome: false,
      previewSunsetNow: false,
    },
    strictLock: {
      active: false,
      lockedUntil: null,
      preventEdits: true,
      preventDelete: true,
      overrideMethod: 'phrase',
      pin: '2468',
      phrase: 'I am choosing distraction over focus',
      delaySeconds: 15,
    },
    sessions: [
      {
        id: 'ses-1',
        label: 'Morning writing sprint',
        durationMinutes: 45,
        completedAt: now - 1000 * 60 * 140,
        blocksDeflected: 4,
        mood: 5,
        ambient: 'rain',
      },
      {
        id: 'ses-2',
        label: 'Design architecture review',
        durationMinutes: 60,
        completedAt: now - 1000 * 60 * 60 * 24,
        blocksDeflected: 6,
        mood: 4,
        ambient: 'brown',
      },
      {
        id: 'ses-3',
        label: 'Reading chapter four',
        durationMinutes: 30,
        completedAt: now - 1000 * 60 * 60 * 44,
        blocksDeflected: 2,
        mood: 5,
        ambient: 'silence',
      },
    ],
    intercepts: [
      {
        id: 'int-1',
        appName: 'Instagram',
        technique: 'Breathing Pause',
        outcome: 'dismissed',
        waitSeconds: 6,
        timestamp: now - 1000 * 60 * 48,
      },
      {
        id: 'int-2',
        appName: 'TikTok',
        technique: 'Hard Shield',
        outcome: 'dismissed',
        waitSeconds: 10,
        timestamp: now - 1000 * 60 * 125,
      },
      {
        id: 'int-3',
        appName: 'X / Twitter',
        technique: 'Intention Check',
        outcome: 'continued',
        waitSeconds: 14,
        timestamp: now - 1000 * 60 * 210,
      },
      {
        id: 'int-4',
        appName: 'YouTube',
        technique: 'Urge Surfing',
        outcome: 'dismissed',
        waitSeconds: 90,
        timestamp: now - 1000 * 60 * 60 * 18,
      },
    ],
    dailySeries: [
      { label: 'Mon', screenMinutes: 198, focusMinutes: 110, pickups: 41, mood: 3 },
      { label: 'Tue', screenMinutes: 164, focusMinutes: 135, pickups: 34, mood: 4 },
      { label: 'Wed', screenMinutes: 148, focusMinutes: 150, pickups: 29, mood: 4 },
      { label: 'Thu', screenMinutes: 112, focusMinutes: 210, pickups: 21, mood: 5 },
      { label: 'Fri', screenMinutes: 136, focusMinutes: 165, pickups: 27, mood: 4 },
      { label: 'Sat', screenMinutes: 175, focusMinutes: 90, pickups: 36, mood: 3 },
      { label: 'Sun', screenMinutes: 89, focusMinutes: 185, pickups: 18, mood: 5 },
    ],
    heatmap: [
      [0, 0, 1, 0, 0, 1, 2], // 07:00
      [0, 1, 0, 0, 1, 2, 2], // 10:00
      [2, 2, 1, 2, 1, 2, 1], // 13:00
      [1, 0, 0, 1, 2, 1, 1], // 16:00
      [2, 2, 3, 2, 3, 2, 2], // 19:00
      [3, 3, 2, 3, 3, 3, 2], // 22:00
    ],
  };
}

function loadState(): DetoxState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<DetoxState>;
    const fallback = createInitialState();
    const mergedApps = (parsed.apps ?? fallback.apps).map((app) => ({
      ...app,
      packageName: app.packageName ?? inferAndroidPackage(app.name),
    }));
    return {
      ...fallback,
      ...parsed,
      apps: mergedApps,
      friction: { ...fallback.friction, ...(parsed.friction ?? {}) },
      bedtime: { ...fallback.bedtime, ...(parsed.bedtime ?? {}) },
      strictLock: { ...fallback.strictLock, ...(parsed.strictLock ?? {}) },
    };
  } catch {
    return createInitialState();
  }
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function isTimeInWindow(nowMin: number, startStr: string, endStr: string): boolean {
  const start = parseMinutes(startStr);
  const end = parseMinutes(endStr);
  if (start === end) return false;
  if (start < end) return nowMin >= start && nowMin < end;
  // Crosses midnight (e.g. 22:00 -> 06:30)
  return nowMin >= start || nowMin < end;
}

interface InterceptMeta {
  trigger?: string;
  note?: string;
  offlineSwap?: string;
}

interface DetoxContextValue {
  state: DetoxState;
  toast: string | null;
  notify: (msg: string) => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  isLockEnforced: boolean;
  strictLockRemainingSeconds: number;
  activeSchedulesNow: ScheduleRule[];
  isDigitalSunsetActive: boolean;
  isNativeAndroidApp: boolean;
  androidPermissions: AndroidPermissionStatus;
  refreshAndroidBridge: () => Promise<void>;
  openAndroidPermission: (kind: 'usage' | 'accessibility' | 'overlay') => Promise<void>;
  requestUnlockModal: () => void;
  unlockModalOpen: boolean;
  closeUnlockModal: () => void;
  armStrictLock: (minutes: number, method?: OverrideMethod, pin?: string) => void;
  releaseStrictLock: () => void;
  updateFriction: (patch: Partial<FrictionConfig>) => boolean;
  applyTeardownPreset: (teardown: AppTeardown) => boolean;
  toggleAppShield: (appId: string) => boolean;
  updateApp: (appId: string, patch: Partial<ManagedApp>) => boolean;
  addApp: (name: string, category: AppCategory, dailyCapMinutes: number, openCap: number) => boolean;
  removeApp: (appId: string) => boolean;
  toggleDomain: (domainId: string) => boolean;
  addDomain: (host: string, note: string) => boolean;
  removeDomain: (domainId: string) => boolean;
  toggleSchedule: (scheduleId: string) => boolean;
  updateSchedule: (scheduleId: string, patch: Partial<ScheduleRule>) => boolean;
  addSchedule: (rule: Omit<ScheduleRule, 'id'>) => boolean;
  removeSchedule: (scheduleId: string) => boolean;
  updateBedtime: (patch: Partial<BedtimeConfig>) => void;
  updateDailyGoal: (minutes: number) => void;
  recordIntercept: (
    appId: string | null,
    appName: string,
    technique: string,
    outcome: 'dismissed' | 'continued',
    waitSeconds: number,
    meta?: InterceptMeta
  ) => void;
  recordFocusSession: (
    label: string,
    durationMinutes: number,
    blocksDeflected: number,
    mood: number,
    ambient: AmbientSound
  ) => void;
  logManualCheckIn: (screenMinutes: number, mood: number) => void;
  exportWorkspaceJson: () => void;
  exportRulesCsv: () => void;
  resetAllData: () => void;
  cloudSyncState: 'local' | 'syncing' | 'synced' | 'error';
  syncNow: () => Promise<void>;
}

const DetoxContext = createContext<DetoxContextValue | null>(null);

export function DetoxProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DetoxState>(loadState);
  const stateRef = useRef(state);
  stateRef.current = state;
  const [toast, setToast] = useState<string | null>(null);
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const isNativeAndroidApp = isNativeAndroid();
  const [androidPermissions, setAndroidPermissions] = useState<AndroidPermissionStatus>({
    usageAccess: false,
    accessibility: false,
    overlay: false,
  });

  const { authReady, user } = useFirebaseAuth();
  const [cloudSyncState, setCloudSyncState] = useState<'local' | 'syncing' | 'synced' | 'error'>(
    'local'
  );
  const hydratedUidRef = useRef<string | null>(null);
  const skipNextCloudSaveRef = useRef(false);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  // Hydrate or bootstrap cloud workspace when Google user signs in
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      hydratedUidRef.current = null;
      setCloudSyncState('local');
      return;
    }
    if (hydratedUidRef.current === user.uid) return;
    let cancelled = false;
    setCloudSyncState('syncing');

    void (async () => {
      try {
        await ensureUserAccountDoc(user);
        const cloud = await loadCloudWorkspace(user.uid);
        if (cancelled) return;
        hydratedUidRef.current = user.uid;
        if (cloud) {
          skipNextCloudSaveRef.current = true;
          setState((prev) => ({
            ...prev,
            ...cloud,
            friction: { ...prev.friction, ...(cloud.friction ?? {}) },
            bedtime: { ...prev.bedtime, ...(cloud.bedtime ?? {}) },
          }));
        } else {
          await saveCloudWorkspace(user.uid, stateRef.current);
        }
        if (!cancelled) setCloudSyncState('synced');
      } catch {
        if (!cancelled) setCloudSyncState('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const syncNow = useCallback(async () => {
    if (!user) return;
    setCloudSyncState('syncing');
    try {
      await ensureUserAccountDoc(user);
      await saveCloudWorkspace(user.uid, stateRef.current);
      setCloudSyncState('synced');
      notify('Synced workspace to Google account');
    } catch {
      setCloudSyncState('error');
      notify('Cloud sync failed — local data remains safe');
    }
  }, [user, notify]);

  // Persist to localStorage, mirror active rules to native Android Shield, and debounce Firestore sync
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
    if (isNativeAndroidApp) {
      void syncRulesToAndroid(state);
    }
    if (!authReady || !user || hydratedUidRef.current !== user.uid) return;
    if (skipNextCloudSaveRef.current) {
      skipNextCloudSaveRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setCloudSyncState('syncing');
      void saveCloudWorkspace(user.uid, state)
        .then(() => setCloudSyncState('synced'))
        .catch(() => setCloudSyncState('error'));
    }, 1800);
    return () => clearTimeout(timer);
  }, [state, isNativeAndroidApp, authReady, user]);

  const refreshAndroidBridge = useCallback(async () => {
    if (!isNativeAndroidApp) return;
    const [perms, pending, usageMap] = await Promise.all([
      getAndroidPermissionStatus(),
      consumePendingAndroidIntercepts(),
      syncRulesToAndroid(stateRef.current),
    ]);
    setAndroidPermissions(perms);

    if (pending.length > 0 || Object.keys(usageMap).length > 0) {
      setState((prev) => {
        const nextApps = prev.apps.map((a) => {
          const pkg = (a.packageName ?? '').trim();
          const liveMins = pkg && usageMap[pkg] !== undefined ? usageMap[pkg] : a.usedTodayMinutes;
          const openDelta = pending.filter(
            (ev) => ev.appId === a.id || ev.appName === a.name
          ).length;
          return {
            ...a,
            usedTodayMinutes: liveMins,
            opensToday: a.opensToday + openDelta,
          };
        });
        const newLogs = pending.map((ev, idx) => ({
          id: `int-native-${ev.timestamp}-${idx}`,
          appName: ev.appName,
          technique: ev.technique,
          outcome: ev.outcome,
          waitSeconds: ev.waitSeconds,
          timestamp: ev.timestamp,
        }));
        return {
          ...prev,
          apps: nextApps,
          intercepts: [...newLogs.reverse(), ...prev.intercepts].slice(0, 60),
        };
      });
    }
  }, [isNativeAndroidApp]);

  useEffect(() => {
    if (!isNativeAndroidApp) return;
    void refreshAndroidBridge();
    const listenerPromise = CapacitorApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        void refreshAndroidBridge();
      }
    });
    return () => {
      void listenerPromise.then((h) => h.remove());
    };
  }, [isNativeAndroidApp, refreshAndroidBridge]);

  const openAndroidPermission = useCallback(
    async (kind: 'usage' | 'accessibility' | 'overlay') => {
      if (!isNativeAndroidApp) {
        notify('Android system settings open automatically in the installed APK');
        return;
      }
      await openAndroidPermissionSettings(kind);
    },
    [isNativeAndroidApp, notify]
  );

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Tick every 1s while strict lock is enforced (or every 30s otherwise for schedule/sunset matching)
  const hasActiveLock = Boolean(state.strictLock.active && state.strictLock.lockedUntil);
  useEffect(() => {
    const intervalMs = hasActiveLock ? 1000 : 30000;
    const t = setInterval(() => setNowMs(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [hasActiveLock]);

  // Auto-release expired strict lock
  useEffect(() => {
    if (!state.strictLock.active || !state.strictLock.lockedUntil) return;
    const remaining = state.strictLock.lockedUntil - Date.now();
    if (remaining <= 0) {
      setState((prev) => ({
        ...prev,
        strictLock: { ...prev.strictLock, active: false, lockedUntil: null },
      }));
      return;
    }
    const timer = setTimeout(() => {
      setState((prev) => ({
        ...prev,
        strictLock: { ...prev.strictLock, active: false, lockedUntil: null },
      }));
      notify('Strict lock window completed');
    }, Math.min(remaining, 2147483647));
    return () => clearTimeout(timer);
  }, [state.strictLock.active, state.strictLock.lockedUntil, notify]);

  const strictLockRemainingSeconds =
    state.strictLock.active && state.strictLock.lockedUntil
      ? Math.max(0, Math.ceil((state.strictLock.lockedUntil - nowMs) / 1000))
      : 0;

  const isLockEnforced = Boolean(
    state.strictLock.active &&
      strictLockRemainingSeconds > 0 &&
      state.strictLock.preventEdits
  );

  // Evaluate active schedules & digital sunset window against current local time
  const currentDate = new Date(nowMs);
  const currentDayIndex = (currentDate.getDay() + 6) % 7; // 0=Mon .. 6=Sun
  const currentMinutes = currentDate.getHours() * 60 + currentDate.getMinutes();

  const activeSchedulesNow = state.schedules.filter(
    (s) => s.active && s.days.includes(currentDayIndex) && isTimeInWindow(currentMinutes, s.startTime, s.endTime)
  );

  const isDigitalSunsetActive = Boolean(
    state.bedtime.previewSunsetNow ||
      (state.bedtime.enabled &&
        isTimeInWindow(currentMinutes, state.bedtime.sunsetStart, state.bedtime.morningRelease))
  );

  const guardEdit = useCallback((): boolean => {
    if (isLockEnforced) {
      setUnlockModalOpen(true);
      notify('Strict lock is active — complete the override check to edit rules');
      return false;
    }
    return true;
  }, [isLockEnforced, notify]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const setTheme = useCallback((theme: 'light' | 'dark') => {
    setState((prev) => ({ ...prev, theme }));
  }, []);

  const armStrictLock = useCallback(
    (minutes: number, method?: OverrideMethod, pin?: string) => {
      setState((prev) => ({
        ...prev,
        strictLock: {
          ...prev.strictLock,
          active: true,
          lockedUntil: Date.now() + minutes * 60 * 1000,
          overrideMethod: method ?? prev.strictLock.overrideMethod,
          pin: pin && pin.length === 4 ? pin : prev.strictLock.pin,
        },
      }));
      notify(`Strict lock armed for ${minutes >= 60 ? `${Math.round(minutes / 60)}h` : `${minutes}m`}`);
    },
    [notify]
  );

  const releaseStrictLock = useCallback(() => {
    setState((prev) => ({
      ...prev,
      strictLock: { ...prev.strictLock, active: false, lockedUntil: null },
    }));
    setUnlockModalOpen(false);
    notify('Strict lock released — rules unlocked');
  }, [notify]);

  const updateFriction = useCallback(
    (patch: Partial<FrictionConfig>) => {
      if (!guardEdit()) return false;
      setState((prev) => ({
        ...prev,
        friction: { ...prev.friction, ...patch },
      }));
      return true;
    },
    [guardEdit]
  );

  const applyTeardownPreset = useCallback(
    (teardown: AppTeardown) => {
      if (!guardEdit()) return false;
      const { defaultMode, label, ...rest } = teardown.preset;
      setState((prev) => ({
        ...prev,
        friction: {
          ...prev.friction,
          ...rest,
          activePresetName: label,
        },
        apps: prev.apps.map((app) =>
          app.shielded ? { ...app, mode: defaultMode } : app
        ),
      }));
      notify(`Applied ${teardown.name} pattern to active shields`);
      return true;
    },
    [guardEdit, notify]
  );

  const toggleAppShield = useCallback(
    (appId: string) => {
      if (!guardEdit()) return false;
      setState((prev) => ({
        ...prev,
        apps: prev.apps.map((a) => (a.id === appId ? { ...a, shielded: !a.shielded } : a)),
      }));
      return true;
    },
    [guardEdit]
  );

  const updateApp = useCallback(
    (appId: string, patch: Partial<ManagedApp>) => {
      if (!guardEdit()) return false;
      setState((prev) => ({
        ...prev,
        apps: prev.apps.map((a) => (a.id === appId ? { ...a, ...patch } : a)),
      }));
      return true;
    },
    [guardEdit]
  );

  const addApp = useCallback(
    (name: string, category: AppCategory, dailyCapMinutes: number, openCap: number) => {
      if (!guardEdit()) return false;
      const trimmed = name.trim();
      if (!trimmed) return false;
      const newApp: ManagedApp = {
        id: `app-${Date.now()}`,
        name: trimmed,
        category,
        baselineMinutes: Math.max(dailyCapMinutes + 20, 35),
        dailyCapMinutes,
        openCap,
        opensToday: 0,
        usedTodayMinutes: 0,
        shielded: true,
        mode: 'timed',
        packageName: inferAndroidPackage(trimmed),
      };
      setState((prev) => ({ ...prev, apps: [newApp, ...prev.apps] }));
      notify(`Added ${trimmed} to App Shield`);
      return true;
    },
    [guardEdit, notify]
  );

  const removeApp = useCallback(
    (appId: string) => {
      if (!guardEdit()) return false;
      setState((prev) => ({ ...prev, apps: prev.apps.filter((a) => a.id !== appId) }));
      notify('Removed app from rule list');
      return true;
    },
    [guardEdit, notify]
  );

  const toggleDomain = useCallback(
    (domainId: string) => {
      if (!guardEdit()) return false;
      setState((prev) => ({
        ...prev,
        domains: prev.domains.map((d) => (d.id === domainId ? { ...d, active: !d.active } : d)),
      }));
      return true;
    },
    [guardEdit]
  );

  const addDomain = useCallback(
    (host: string, note: string) => {
      if (!guardEdit()) return false;
      const cleaned = host.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (!cleaned) return false;
      const entry: BlockedDomain = {
        id: `dom-${Date.now()}`,
        host: cleaned,
        note: note.trim() || 'Custom distraction rule',
        active: true,
      };
      setState((prev) => ({ ...prev, domains: [entry, ...prev.domains] }));
      notify(`Blocked ${cleaned}`);
      return true;
    },
    [guardEdit, notify]
  );

  const removeDomain = useCallback(
    (domainId: string) => {
      if (!guardEdit()) return false;
      setState((prev) => ({ ...prev, domains: prev.domains.filter((d) => d.id !== domainId) }));
      return true;
    },
    [guardEdit]
  );

  const toggleSchedule = useCallback(
    (scheduleId: string) => {
      if (!guardEdit()) return false;
      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) => (s.id === scheduleId ? { ...s, active: !s.active } : s)),
      }));
      return true;
    },
    [guardEdit]
  );

  const updateSchedule = useCallback(
    (scheduleId: string, patch: Partial<ScheduleRule>) => {
      if (!guardEdit()) return false;
      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.map((s) => (s.id === scheduleId ? { ...s, ...patch } : s)),
      }));
      return true;
    },
    [guardEdit]
  );

  const addSchedule = useCallback(
    (rule: Omit<ScheduleRule, 'id'>) => {
      if (!guardEdit()) return false;
      setState((prev) => ({
        ...prev,
        schedules: [{ ...rule, id: `sch-${Date.now()}` }, ...prev.schedules],
      }));
      notify(`Added schedule “${rule.name}”`);
      return true;
    },
    [guardEdit, notify]
  );

  const removeSchedule = useCallback(
    (scheduleId: string) => {
      if (!guardEdit()) return false;
      setState((prev) => ({
        ...prev,
        schedules: prev.schedules.filter((s) => s.id !== scheduleId),
      }));
      return true;
    },
    [guardEdit]
  );

  const updateBedtime = useCallback((patch: Partial<BedtimeConfig>) => {
    setState((prev) => ({ ...prev, bedtime: { ...prev.bedtime, ...patch } }));
  }, []);

  const updateDailyGoal = useCallback((minutes: number) => {
    setState((prev) => ({ ...prev, dailyGoalMinutes: Math.max(30, Math.min(360, minutes)) }));
  }, []);

  const recordIntercept = useCallback(
    (
      appId: string | null,
      appName: string,
      technique: string,
      outcome: 'dismissed' | 'continued',
      waitSeconds: number,
      meta?: InterceptMeta
    ) => {
      setState((prev) => ({
        ...prev,
        apps: appId
          ? prev.apps.map((a) =>
              a.id === appId
                ? {
                    ...a,
                    opensToday: a.opensToday + 1,
                    usedTodayMinutes: outcome === 'continued' ? a.usedTodayMinutes + 5 : a.usedTodayMinutes,
                  }
                : a
            )
          : prev.apps,
        intercepts: [
          {
            id: `int-${Date.now()}`,
            appName,
            technique,
            outcome,
            waitSeconds,
            timestamp: Date.now(),
            ...(meta?.trigger ? { trigger: meta.trigger } : {}),
            ...(meta?.note ? { note: meta.note } : {}),
            ...(meta?.offlineSwap ? { offlineSwap: meta.offlineSwap } : {}),
          },
          ...prev.intercepts,
        ].slice(0, 60),
      }));
      notify(
        outcome === 'dismissed'
          ? `Deflected ${appName} via ${technique}`
          : `Logged mindful visit to ${appName}`
      );
    },
    [notify]
  );

  const recordFocusSession = useCallback(
    (
      label: string,
      durationMinutes: number,
      blocksDeflected: number,
      mood: number,
      ambient: AmbientSound
    ) => {
      setState((prev) => {
        const nextSeries = [...prev.dailySeries];
        const last = nextSeries[nextSeries.length - 1];
        if (last) {
          nextSeries[nextSeries.length - 1] = {
            ...last,
            focusMinutes: last.focusMinutes + durationMinutes,
            mood,
          };
        }
        return {
          ...prev,
          streakDays: prev.streakDays + (durationMinutes >= 25 && prev.sessions.length === 0 ? 1 : 0),
          dailySeries: nextSeries,
          sessions: [
            {
              id: `ses-${Date.now()}`,
              label: label.trim() || 'Quiet focus block',
              durationMinutes,
              completedAt: Date.now(),
              blocksDeflected,
              mood,
              ambient,
            },
            ...prev.sessions,
          ],
        };
      });
      notify(`Saved ${durationMinutes}m focus session`);
    },
    [notify]
  );

  const logManualCheckIn = useCallback(
    (screenMinutes: number, mood: number) => {
      setState((prev) => {
        const nextSeries = [...prev.dailySeries];
        const last = nextSeries[nextSeries.length - 1];
        if (last) {
          nextSeries[nextSeries.length - 1] = {
            ...last,
            screenMinutes,
            mood,
          };
        }
        return { ...prev, dailySeries: nextSeries };
      });
      notify('Logged today’s screen time and mood check-in');
    },
    [notify]
  );

  const exportWorkspaceJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stillness-detox-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported local workspace JSON');
  }, [state, notify]);

  const exportRulesCsv = useCallback(() => {
    const headers = ['App', 'Category', 'Shielded', 'Mode', 'DailyCapMin', 'OpenCap', 'OpensToday'];
    const rows = state.apps.map((a) => [
      a.name,
      a.category,
      a.shielded ? 'Yes' : 'No',
      a.mode,
      String(a.dailyCapMinutes),
      String(a.openCap),
      String(a.opensToday),
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'stillness-blocking-rules.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported blocking rules CSV');
  }, [state.apps, notify]);

  const resetAllData = useCallback(() => {
    const fresh = createInitialState();
    setState((prev) => ({ ...fresh, theme: prev.theme }));
    notify('Reset workspace to calm starter defaults');
  }, [notify]);

  return (
    <DetoxContext.Provider
      value={{
        state,
        toast,
        notify,
        toggleTheme,
        setTheme,
        isLockEnforced,
        strictLockRemainingSeconds,
        activeSchedulesNow,
        isDigitalSunsetActive,
        isNativeAndroidApp,
        androidPermissions,
        refreshAndroidBridge,
        openAndroidPermission,
        requestUnlockModal: () => setUnlockModalOpen(true),
        unlockModalOpen,
        closeUnlockModal: () => setUnlockModalOpen(false),
        armStrictLock,
        releaseStrictLock,
        updateFriction,
        applyTeardownPreset,
        toggleAppShield,
        updateApp,
        addApp,
        removeApp,
        toggleDomain,
        addDomain,
        removeDomain,
        toggleSchedule,
        updateSchedule,
        addSchedule,
        removeSchedule,
        updateBedtime,
        updateDailyGoal,
        recordIntercept,
        recordFocusSession,
        logManualCheckIn,
        exportWorkspaceJson,
        exportRulesCsv,
        resetAllData,
        cloudSyncState,
        syncNow,
      }}
    >
      {children}
    </DetoxContext.Provider>
  );
}

export function useDetox() {
  const ctx = useContext(DetoxContext);
  if (!ctx) throw new Error('useDetox must be used inside DetoxProvider');
  return ctx;
}
