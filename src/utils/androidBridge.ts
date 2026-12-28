import { Capacitor, registerPlugin } from '@capacitor/core';
import type { DetoxState } from '../types/detox';

export interface AndroidPermissionStatus {
  usageAccess: boolean;
  accessibility: boolean;
  overlay: boolean;
}

export interface PendingNativeIntercept {
  appId?: string;
  appName: string;
  technique: string;
  outcome: 'dismissed' | 'continued';
  waitSeconds: number;
  timestamp: number;
}

interface StillnessShieldPluginInterface {
  getPermissionStatus(): Promise<AndroidPermissionStatus>;
  openUsageAccessSettings(): Promise<void>;
  openAccessibilitySettings(): Promise<void>;
  openOverlaySettings(): Promise<void>;
  syncRules(options: { rules: unknown }): Promise<{
    synced: boolean;
    usageMinutesByPackage?: Record<string, number>;
  }>;
  consumePendingIntercepts(): Promise<{ items: PendingNativeIntercept[] }>;
}

const StillnessShield = registerPlugin<StillnessShieldPluginInterface>('StillnessShield');

const KNOWN_PACKAGES: Record<string, string> = {
  instagram: 'com.instagram.android',
  tiktok: 'com.zhiliaoapp.musically',
  youtube: 'com.google.android.youtube',
  twitter: 'com.twitter.android',
  x: 'com.twitter.android',
  reddit: 'com.reddit.frontpage',
  facebook: 'com.facebook.katana',
  snapchat: 'com.snapchat.android',
  threads: 'com.instagram.barcelona',
  netflix: 'com.netflix.mediaclient',
  twitch: 'tv.twitch.android.app',
  discord: 'com.discord',
  chrome: 'com.android.chrome',
};

export function inferAndroidPackage(name: string): string {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  for (const [key, pkg] of Object.entries(KNOWN_PACKAGES)) {
    if (normalized.includes(key)) {
      return pkg;
    }
  }
  return '';
}

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function getAndroidPermissionStatus(): Promise<AndroidPermissionStatus> {
  if (!isNativeAndroid()) {
    return { usageAccess: false, accessibility: false, overlay: false };
  }
  try {
    return await StillnessShield.getPermissionStatus();
  } catch {
    return { usageAccess: false, accessibility: false, overlay: false };
  }
}

export async function openAndroidPermissionSettings(
  kind: 'usage' | 'accessibility' | 'overlay'
): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    if (kind === 'usage') await StillnessShield.openUsageAccessSettings();
    else if (kind === 'accessibility') await StillnessShield.openAccessibilitySettings();
    else await StillnessShield.openOverlaySettings();
    return true;
  } catch {
    return false;
  }
}

export async function syncRulesToAndroid(state: DetoxState): Promise<Record<string, number>> {
  if (!isNativeAndroid()) return {};
  try {
    const payload = {
      apps: state.apps.map((a) => ({
        id: a.id,
        name: a.name,
        packageName: (a.packageName ?? inferAndroidPackage(a.name)).trim(),
        shielded: a.shielded,
        mode: a.mode,
        dailyCapMinutes: a.dailyCapMinutes,
        openCap: a.openCap,
        opensToday: a.opensToday,
        usedTodayMinutes: a.usedTodayMinutes,
      })),
      schedules: state.schedules,
      friction: state.friction,
      strictLock: state.strictLock,
      bedtime: state.bedtime,
    };
    const res = await StillnessShield.syncRules({ rules: payload });
    return res.usageMinutesByPackage ?? {};
  } catch {
    return {};
  }
}

export async function consumePendingAndroidIntercepts(): Promise<PendingNativeIntercept[]> {
  if (!isNativeAndroid()) return [];
  try {
    const res = await StillnessShield.consumePendingIntercepts();
    return Array.isArray(res.items) ? res.items : [];
  } catch {
    return [];
  }
}
