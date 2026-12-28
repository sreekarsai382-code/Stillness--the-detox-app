import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  Plus,
  Trash2,
  Play,
  Search,
  Globe,
  Calendar,
  Download,
  Smartphone,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { AppCategory, FrictionMode, ManagedApp, OverrideMethod } from '../../types/detox';
import { useDetox } from '../../context/DetoxContext';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const CATEGORIES: AppCategory[] = ['Social', 'Short Video', 'News', 'Messaging', 'Shopping', 'Games'];

function formatCountdown(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function BlockingAdminView({
  onSimulateApp,
}: {
  onSimulateApp: (app: ManagedApp) => void;
}) {
  const {
    state,
    isLockEnforced,
    strictLockRemainingSeconds,
    activeSchedulesNow,
    isNativeAndroidApp,
    androidPermissions,
    refreshAndroidBridge,
    openAndroidPermission,
    requestUnlockModal,
    armStrictLock,
    updateFriction,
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
    exportRulesCsv,
  } = useDetox();

  const [lockDuration, setLockDuration] = useState(60);
  const [lockMethod, setLockMethod] = useState<OverrideMethod>(state.strictLock.overrideMethod);
  const [search, setSearch] = useState('');
  const [newAppName, setNewAppName] = useState('');
  const [newAppCat, setNewAppCat] = useState<AppCategory>('Social');
  const [newDomainHost, setNewDomainHost] = useState('');
  const [newDomainNote, setNewDomainNote] = useState('');
  const [newSchedName, setNewSchedName] = useState('');
  const [newSchedStart, setNewSchedStart] = useState('14:00');
  const [newSchedEnd, setNewSchedEnd] = useState('16:00');
  const [newSchedMode, setNewSchedMode] = useState<FrictionMode>('hard');
  const [newSchedDays, setNewSchedDays] = useState<number[]>([0, 1, 2, 3, 4]);

  const activeSchedIds = new Set(activeSchedulesNow.map((s) => s.id));

  const filteredApps = state.apps.filter(
    (a) =>
      a.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      a.category.toLowerCase().includes(search.trim().toLowerCase())
  );

  const handleAddApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (addApp(newAppName, newAppCat, 20, 4)) {
      setNewAppName('');
    }
  };

  const handleAddDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (addDomain(newDomainHost, newDomainNote)) {
      setNewDomainHost('');
      setNewDomainNote('');
    }
  };

  const toggleNewSchedDay = (dayIdx: number) => {
    setNewSchedDays((prev) =>
      prev.includes(dayIdx)
        ? prev.length > 1
          ? prev.filter((d) => d !== dayIdx)
          : prev
        : [...prev, dayIdx].sort((a, b) => a - b)
    );
  };

  const handleAddSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchedName.trim()) return;
    const ok = addSchedule({
      name: newSchedName.trim(),
      startTime: newSchedStart,
      endTime: newSchedEnd,
      days: newSchedDays,
      mode: newSchedMode,
      active: true,
      description: 'Custom automated blocking window.',
    });
    if (ok) setNewSchedName('');
  };

  return (
    <div className="max-w-[1120px] mx-auto px-6 md:px-10 py-10 md:py-14 space-y-16">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] text-[#1E5E4B] dark:text-[#7EC0AA]">
            Administration · Browser Rule Engine & Simulator
          </p>
          <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold tracking-tight leading-[1.1] mt-2">
            App blocking & strict lock
          </h1>
          <p className="text-[15px] text-[#555D66] dark:text-[#98A6A2] mt-2 leading-relaxed">
            Configure daily open caps, escalating delays, schedules, and anti-bypass locks. Click <strong>Simulate</strong> on any app to test the real intercept flow live.
          </p>
        </div>
        <button
          type="button"
          onClick={exportRulesCsv}
          className="h-10 px-4 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-white dark:bg-[#131918] text-[13px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer hover:border-[#1E5E4B]"
        >
          <Download className="w-3.5 h-3.5" />
          Export rules CSV
        </button>
      </section>

      {/* Strict Lock Anti-Bypass Card */}
      <section
        className={`rounded-3xl border p-8 md:p-9 transition-colors ${
          isLockEnforced
            ? 'bg-[#0F1614] border-[#253B34] text-white'
            : 'bg-white dark:bg-[#131918] border-[#E2E5E8] dark:border-[#232D2B]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <p
              className={`font-mono text-[12px] flex items-center gap-1.5 tabular-nums ${
                isLockEnforced ? 'text-[#89C2AE]' : 'text-[#66707A] dark:text-[#98A6A2]'
              }`}
            >
              {isLockEnforced ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              {isLockEnforced
                ? `Strict lock active · ${formatCountdown(strictLockRemainingSeconds)} remaining`
                : 'Strict lock unlocked'}
            </p>
            <h2 className="text-[22px] font-bold tracking-tight">
              {isLockEnforced
                ? 'Rule edits and deletions are blocked.'
                : 'Prevent impulsive rule edits (Opal / Jomo style)'}
            </h2>
            <p
              className={`text-[14px] leading-relaxed ${
                isLockEnforced ? 'text-white/65' : 'text-[#555D66] dark:text-[#98A6A2]'
              }`}
            >
              {isLockEnforced
                ? `Override method: ${state.strictLock.overrideMethod}. All toggles, removals, and presets stay gated until released.`
                : 'Arm a timer that gates edits behind a typed commitment phrase, 4-digit PIN, or cooling-off delay.'}
            </p>
          </div>

          {isLockEnforced ? (
            <button
              type="button"
              onClick={requestUnlockModal}
              className="h-11 px-5 rounded-xl bg-white text-[#111417] text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Request emergency unlock
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={lockDuration}
                onChange={(e) => setLockDuration(Number(e.target.value))}
                aria-label="Strict lock duration"
                className="h-10 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-3 text-[13px]"
              >
                <option value={15}>15 minutes</option>
                <option value={60}>1 hour</option>
                <option value={240}>4 hours</option>
                <option value={480}>8 hours</option>
              </select>
              <select
                value={lockMethod}
                onChange={(e) => setLockMethod(e.target.value as OverrideMethod)}
                aria-label="Override method"
                className="h-10 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-3 text-[13px]"
              >
                <option value="phrase">Typed phrase</option>
                <option value="pin">4-digit PIN (2468)</option>
                <option value="delay">15s cooling-off</option>
              </select>
              <button
                type="button"
                onClick={() => armStrictLock(lockDuration, lockMethod)}
                className="h-10 px-5 rounded-xl bg-[#111417] dark:bg-white text-white dark:text-[#111417] text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Arm strict lock
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Android Device Shield & Blocking Permissions */}
      <section className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-7 md:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-[11.5px] text-[#1E5E4B] dark:text-[#7EC0AA] flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5" />
              {isNativeAndroidApp
                ? 'Android APK active · Native Accessibility & UsageStats bridge'
                : 'Android APK permissions · Ready for laptop build'}
            </p>
            <h2 className="text-[20px] font-bold tracking-tight">
              Android Device Shield
            </h2>
            <p className="text-[13.5px] text-[#555D66] dark:text-[#98A6A2]">
              {isNativeAndroidApp
                ? 'Grant all three Android permissions below so Stillness detects shielded apps and shows the calm pause overlay.'
                : 'When built into your Android APK via Android Studio, these three permissions enforce your rules across Instagram, YouTube, and other apps.'}
            </p>
          </div>
          {isNativeAndroidApp && (
            <button
              type="button"
              onClick={() => void refreshAndroidBridge()}
              className="h-11 px-4 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] text-[13px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer hover:border-[#1E5E4B]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh status
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(
            [
              {
                key: 'usage' as const,
                title: 'Usage Access',
                detail: 'Reads daily foreground minutes per app',
                granted: androidPermissions.usageAccess,
              },
              {
                key: 'accessibility' as const,
                title: 'Accessibility Shield',
                detail: 'Detects shielded app launches without reading text',
                granted: androidPermissions.accessibility,
              },
              {
                key: 'overlay' as const,
                title: 'Display Over Apps',
                detail: 'Opens the calm breathing pause screen',
                granted: androidPermissions.overlay,
              },
            ] as const
          ).map((perm) => (
            <div
              key={perm.key}
              className="rounded-2xl border border-[#E2E5E8] dark:border-[#232D2B] bg-[#FAFBFB] dark:bg-[#0E1413] p-4 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px] font-semibold">{perm.title}</p>
                  {isNativeAndroidApp && perm.granted && (
                    <CheckCircle2 className="w-4 h-4 text-[#1E5E4B] dark:text-[#7EC0AA] shrink-0" />
                  )}
                </div>
                <p className="text-[12px] text-[#555D66] dark:text-[#98A6A2] mt-1 leading-relaxed">
                  {perm.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void openAndroidPermission(perm.key)}
                className={`h-11 px-3.5 rounded-xl text-[12.5px] font-semibold transition-colors cursor-pointer ${
                  isNativeAndroidApp && perm.granted
                    ? 'bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE]'
                    : 'bg-[#111417] dark:bg-white text-white dark:text-[#111417]'
                }`}
              >
                {isNativeAndroidApp
                  ? perm.granted
                    ? 'Enabled · Settings'
                    : 'Enable in Settings'
                  : 'APK Setting'}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Progressive Friction Rule Engine */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-[24px] font-bold tracking-tight">Friction parameters</h2>
            <p className="text-[14px] text-[#555D66] dark:text-[#98A6A2] mt-1">
              Active preset: <span className="font-medium text-[#111417] dark:text-white">{state.friction.activePresetName}</span>
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <label className="space-y-2.5 block">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#555D66] dark:text-[#98A6A2]">Base delay</span>
                <span className="font-mono font-semibold tabular-nums">{state.friction.baseWaitSeconds}s</span>
              </div>
              <input
                type="range"
                min={3}
                max={30}
                value={state.friction.baseWaitSeconds}
                onChange={(e) => updateFriction({ baseWaitSeconds: Number(e.target.value) })}
                className="w-full accent-[#1E5E4B] dark:accent-[#7EC0AA] cursor-pointer"
              />
            </label>

            <label className="space-y-2.5 block">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#555D66] dark:text-[#98A6A2]">Add per open</span>
                <span className="font-mono font-semibold tabular-nums">+{state.friction.incrementPerOpenSeconds}s</span>
              </div>
              <input
                type="range"
                min={0}
                max={15}
                value={state.friction.incrementPerOpenSeconds}
                onChange={(e) => updateFriction({ incrementPerOpenSeconds: Number(e.target.value) })}
                className="w-full accent-[#1E5E4B] dark:accent-[#7EC0AA] cursor-pointer"
              />
            </label>

            <label className="space-y-2.5 block">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#555D66] dark:text-[#98A6A2]">Cooldown gap</span>
                <span className="font-mono font-semibold tabular-nums">{state.friction.cooldownMinutes}m</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                step={5}
                value={state.friction.cooldownMinutes}
                onChange={(e) => updateFriction({ cooldownMinutes: Number(e.target.value) })}
                className="w-full accent-[#1E5E4B] dark:accent-[#7EC0AA] cursor-pointer"
              />
            </label>

            <label className="space-y-2.5 block">
              <div className="flex justify-between text-[13px]">
                <span className="text-[#555D66] dark:text-[#98A6A2]">Max visit</span>
                <span className="font-mono font-semibold tabular-nums">{state.friction.maxMinutesPerOpen}m</span>
              </div>
              <input
                type="range"
                min={2}
                max={20}
                value={state.friction.maxMinutesPerOpen}
                onChange={(e) => updateFriction({ maxMinutesPerOpen: Number(e.target.value) })}
                className="w-full accent-[#1E5E4B] dark:accent-[#7EC0AA] cursor-pointer"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#ECEEF0] dark:border-[#232D2B]">
            <label className="space-y-2 block">
              <span className="text-[12.5px] font-medium text-[#555D66] dark:text-[#98A6A2]">
                Intercept reflection message
              </span>
              <input
                type="text"
                value={state.friction.customPromptMessage}
                onChange={(e) => updateFriction({ customPromptMessage: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-4 text-[13.5px] focus:outline-none focus:border-[#1E5E4B]"
              />
            </label>

            <div className="flex flex-wrap items-center gap-6 md:pt-6">
              <label className="flex items-center gap-2.5 text-[13.5px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.friction.requireBreathingBeforeOpen}
                  onChange={(e) => updateFriction({ requireBreathingBeforeOpen: e.target.checked })}
                  className="w-4 h-4 accent-[#1E5E4B]"
                />
                <span>Breathing cue</span>
              </label>
              <label className="flex items-center gap-2.5 text-[13.5px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.friction.requireIntentionPrompt}
                  onChange={(e) => updateFriction({ requireIntentionPrompt: e.target.checked })}
                  className="w-4 h-4 accent-[#1E5E4B]"
                />
                <span>Intention check</span>
              </label>
            </div>
          </div>
        </div>
      </section>

      {/* Managed Apps Table */}
      <section className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="text-[24px] font-bold tracking-tight">Managed apps</h2>
            <p className="text-[14px] text-[#555D66] dark:text-[#98A6A2] mt-1">
              {state.apps.filter((a) => a.shielded).length} of {state.apps.length} shielded
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7C8590] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter apps..."
                className="h-10 pl-9 pr-3 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-white dark:bg-[#131918] text-[13px] focus:outline-none focus:border-[#1E5E4B]"
              />
            </div>

            <form onSubmit={handleAddApp} className="flex items-center gap-2">
              <input
                type="text"
                value={newAppName}
                onChange={(e) => setNewAppName(e.target.value)}
                placeholder="Add app name..."
                className="h-10 w-36 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-white dark:bg-[#131918] px-3 text-[13px] focus:outline-none focus:border-[#1E5E4B]"
              />
              <select
                value={newAppCat}
                onChange={(e) => setNewAppCat(e.target.value as AppCategory)}
                aria-label="App category"
                className="h-10 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-white dark:bg-[#131918] px-2.5 text-[13px]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                type="submit"
                className="h-10 px-3.5 rounded-xl bg-[#1E5E4B] dark:bg-[#7EC0AA] text-white dark:text-[#0B0F0E] text-[13px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>
          </div>
        </div>

        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-[#E2E5E8] dark:border-[#232D2B] text-[12px] text-[#66707A] dark:text-[#98A6A2]">
                <th className="py-4 px-6 font-medium">App</th>
                <th className="py-4 px-4 font-medium">Mode</th>
                <th className="py-4 px-4 font-medium">Opens today</th>
                <th className="py-4 px-4 font-medium">Daily cap</th>
                <th className="py-4 px-4 font-medium">Shield</th>
                <th className="py-4 px-6 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEEF0] dark:divide-[#1E2725] text-[13.5px]">
              {filteredApps.map((app) => (
                <tr key={app.id} className="hover:bg-[#FAFBFB] dark:hover:bg-white/[0.02]">
                  <td className="py-4 px-6">
                    <p className="font-semibold">{app.name}</p>
                    <p className="text-[11.5px] text-[#66707A] dark:text-[#98A6A2]">{app.category}</p>
                    <input
                      type="text"
                      value={app.packageName ?? ''}
                      onChange={(e) => updateApp(app.id, { packageName: e.target.value })}
                      placeholder="com.example.app"
                      aria-label={`Android package ID for ${app.name}`}
                      className="mt-1.5 h-8 w-44 rounded-lg border border-[#ECEEF0] dark:border-[#232D2B] bg-[#FAFBFB] dark:bg-[#0E1413] px-2 font-mono text-[11px] text-[#555D66] dark:text-[#98A6A2] focus:outline-none focus:border-[#1E5E4B]"
                    />
                  </td>
                  <td className="py-4 px-4">
                    <select
                      value={app.mode}
                      onChange={(e) => updateApp(app.id, { mode: e.target.value as FrictionMode })}
                      aria-label={`Friction mode for ${app.name}`}
                      className="h-9 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-2.5 text-[12.5px]"
                    >
                      <option value="gentle">Gentle delay</option>
                      <option value="timed">Timed cap</option>
                      <option value="hard">Hard lock</option>
                    </select>
                  </td>
                  <td className="py-4 px-4 font-mono tabular-nums text-[12.5px]">
                    {app.opensToday} / {app.openCap}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2 font-mono text-[12.5px] tabular-nums">
                      <input
                        type="number"
                        min={5}
                        max={120}
                        value={app.dailyCapMinutes}
                        onChange={(e) =>
                          updateApp(app.id, { dailyCapMinutes: Math.max(5, Number(e.target.value)) })
                        }
                        aria-label={`Daily minute cap for ${app.name}`}
                        className="w-16 h-8 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-2 text-center"
                      />
                      <span className="text-[#66707A] dark:text-[#98A6A2]">min</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <button
                      type="button"
                      onClick={() => toggleAppShield(app.id)}
                      className={`h-8 px-3 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                        app.shielded
                          ? 'bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE]'
                          : 'bg-[#ECEEF0] dark:bg-[#1E2725] text-[#66707A] dark:text-[#98A6A2]'
                      }`}
                    >
                      {app.shielded ? 'On' : 'Off'}
                    </button>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSimulateApp(app)}
                        className="h-8 px-3 rounded-lg bg-[#111417] dark:bg-white text-white dark:text-[#111417] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        Simulate
                      </button>
                      <button
                        type="button"
                        onClick={() => removeApp(app.id)}
                        aria-label={`Remove ${app.name}`}
                        className="p-2 rounded-lg text-[#7C8590] hover:text-[#8B3A35] hover:bg-[#F6EEED] dark:hover:bg-[#2E1E1D] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Domains & Schedules side by side with generous spacing */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10 pb-8">
        {/* Domain Blocker */}
        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-[#1E5E4B] dark:text-[#7EC0AA]" />
            <h2 className="text-[20px] font-bold tracking-tight">Website & domain blocker</h2>
          </div>

          <form onSubmit={handleAddDomain} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newDomainHost}
              onChange={(e) => setNewDomainHost(e.target.value)}
              placeholder="domain.com/path"
              className="flex-1 h-10 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-3 text-[13px] font-mono focus:outline-none focus:border-[#1E5E4B]"
            />
            <input
              type="text"
              value={newDomainNote}
              onChange={(e) => setNewDomainNote(e.target.value)}
              placeholder="Reason"
              className="sm:w-32 h-10 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-3 text-[13px] focus:outline-none focus:border-[#1E5E4B]"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-[#111417] dark:bg-white text-white dark:text-[#111417] text-[13px] font-semibold cursor-pointer"
            >
              Block
            </button>
          </form>

          <div className="divide-y divide-[#ECEEF0] dark:divide-[#1E2725]">
            {state.domains.map((dom) => (
              <div key={dom.id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[13px] truncate">{dom.host}</p>
                  <p className="text-[11.5px] text-[#66707A] dark:text-[#98A6A2]">{dom.note}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleDomain(dom.id)}
                    className={`h-7 px-2.5 rounded-lg text-[11.5px] font-semibold cursor-pointer ${
                      dom.active
                        ? 'bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE]'
                        : 'bg-[#ECEEF0] dark:bg-[#1E2725] text-[#66707A]'
                    }`}
                  >
                    {dom.active ? 'Blocked' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeDomain(dom.id)}
                    aria-label={`Remove ${dom.host}`}
                    className="p-1.5 text-[#7C8590] hover:text-[#8B3A35] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recurring Schedules */}
        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-8 space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-[#1E5E4B] dark:text-[#7EC0AA]" />
              <h2 className="text-[20px] font-bold tracking-tight">Recurring schedules</h2>
            </div>
            <span className="font-mono text-[11.5px] text-[#1E5E4B] dark:text-[#7EC0AA] tabular-nums">
              {activeSchedulesNow.length > 0
                ? `${activeSchedulesNow.length} live now`
                : `${state.schedules.filter((s) => s.active).length} armed`}
            </span>
          </div>

          <form onSubmit={handleAddSchedule} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2">
              <input
                type="text"
                value={newSchedName}
                onChange={(e) => setNewSchedName(e.target.value)}
                placeholder="New window name..."
                className="h-10 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-3 text-[13px] focus:outline-none focus:border-[#1E5E4B]"
              />
              <input
                type="time"
                value={newSchedStart}
                onChange={(e) => setNewSchedStart(e.target.value)}
                aria-label="Start time"
                className="h-10 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-2 text-[12px] font-mono"
              />
              <input
                type="time"
                value={newSchedEnd}
                onChange={(e) => setNewSchedEnd(e.target.value)}
                aria-label="End time"
                className="h-10 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-2 text-[12px] font-mono"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1" role="group" aria-label="New schedule days">
                {DAYS.map((day, idx) => {
                  const selected = newSchedDays.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleNewSchedDay(idx)}
                      className={`w-7 h-7 rounded-lg font-mono text-[11px] font-semibold border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1E5E4B] dark:bg-[#7EC0AA] border-[#1E5E4B] dark:border-[#7EC0AA] text-white dark:text-[#0B1411]'
                          : 'bg-[#FAFBFB] dark:bg-[#0E1413] border-[#DCE0E4] dark:border-[#2C3835] text-[#66707A] dark:text-[#98A6A2]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={newSchedMode}
                  onChange={(e) => setNewSchedMode(e.target.value as FrictionMode)}
                  aria-label="New schedule lock mode"
                  className="h-9 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-2.5 text-[12px]"
                >
                  <option value="gentle">Gentle delay</option>
                  <option value="timed">Timed cap</option>
                  <option value="hard">Hard lock</option>
                </select>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-xl bg-[#111417] dark:bg-white text-white dark:text-[#111417] text-[12.5px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  Add rule
                </button>
              </div>
            </div>
          </form>

          <div className="divide-y divide-[#ECEEF0] dark:divide-[#1E2725]">
            {state.schedules.map((s) => {
              const liveNow = activeSchedIds.has(s.id);
              return (
                <div key={s.id} className="py-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[14px] font-semibold">
                        {s.name}
                        {liveNow && (
                          <span className="ml-2 font-mono text-[11px] font-medium text-[#1E5E4B] dark:text-[#7EC0AA]">
                            · Active now
                          </span>
                        )}
                      </p>
                      <p className="text-[12px] font-mono text-[#66707A] dark:text-[#98A6A2] tabular-nums">
                        {s.startTime} – {s.endTime}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={s.mode}
                        onChange={(e) => updateSchedule(s.id, { mode: e.target.value as FrictionMode })}
                        aria-label={`Lock mode for ${s.name}`}
                        className="h-7 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-2 text-[11.5px]"
                      >
                        <option value="gentle">Gentle</option>
                        <option value="timed">Timed</option>
                        <option value="hard">Hard</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleSchedule(s.id)}
                        className={`h-7 px-2.5 rounded-lg text-[11.5px] font-semibold cursor-pointer ${
                          s.active
                            ? 'bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#89C2AE]'
                            : 'bg-[#ECEEF0] dark:bg-[#1E2725] text-[#66707A]'
                        }`}
                      >
                        {s.active ? 'Active' : 'Off'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSchedule(s.id)}
                        aria-label={`Remove ${s.name}`}
                        className="p-1.5 text-[#7C8590] hover:text-[#8B3A35] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {DAYS.map((day, idx) => {
                      const on = s.days.includes(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            const nextDays = on
                              ? s.days.length > 1
                                ? s.days.filter((d) => d !== idx)
                                : s.days
                              : [...s.days, idx].sort((a, b) => a - b);
                            updateSchedule(s.id, { days: nextDays });
                          }}
                          className={`w-6 h-6 rounded text-[10px] font-mono font-semibold cursor-pointer transition-colors ${
                            on
                              ? 'bg-[#E8F1ED] dark:bg-[#182A24] text-[#154336] dark:text-[#7EC0AA]'
                              : 'text-[#8A919C] dark:text-[#586662] hover:bg-[#F4F5F6] dark:hover:bg-white/5'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
