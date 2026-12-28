import React, { useEffect, useState } from 'react';
import { Moon, Download, RotateCcw, Plus, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { AmbientSound } from '../../types/detox';
import { useDetox } from '../../context/DetoxContext';
import { calmAudio } from '../../utils/audio';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const BANDS = ['07:00', '10:00', '13:00', '16:00', '19:00', '22:00'];

export function AnalyticsView() {
  const {
    state,
    isDigitalSunsetActive,
    updateBedtime,
    addSchedule,
    logManualCheckIn,
    exportWorkspaceJson,
    resetAllData,
    updateDailyGoal,
  } = useDetox();

  const [checkScreen, setCheckScreen] = useState(125);
  const [checkMood, setCheckMood] = useState(4);
  const [sunsetAmbient, setSunsetAmbient] = useState<AmbientSound>('silence');

  const triggerCounts = state.intercepts.reduce<Record<string, number>>((acc, log) => {
    if (log.trigger) acc[log.trigger] = (acc[log.trigger] ?? 0) + 1;
    return acc;
  }, {});
  const topTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);

  useEffect(() => {
    return () => {
      calmAudio.stop(450);
    };
  }, []);

  const selectSunsetAmbient = (sound: AmbientSound) => {
    setSunsetAmbient(sound);
    if (sound === 'silence') {
      calmAudio.stop(450);
    } else {
      calmAudio.play(sound);
    }
  };

  const totalFocusMin = state.dailySeries.reduce((s, d) => s + d.focusMinutes, 0);
  const avgScreenMin = Math.round(
    state.dailySeries.reduce((s, d) => s + d.screenMinutes, 0) / Math.max(1, state.dailySeries.length)
  );
  const baselineWeekly = state.apps.reduce((s, a) => s + a.baselineMinutes, 0) * 7;
  const currentWeekly = state.dailySeries.reduce((s, d) => s + d.screenMinutes, 0);
  const reclaimedWeeklyHrs = Math.max(0, (baselineWeekly - currentWeekly) / 60);
  const reclaimedYearlyHrs = Math.round(reclaimedWeeklyHrs * 52);

  const lowDays = state.dailySeries.filter((d) => d.screenMinutes < 150);
  const highDays = state.dailySeries.filter((d) => d.screenMinutes >= 150);
  const avgMoodLow =
    lowDays.length > 0
      ? (lowDays.reduce((s, d) => s + d.mood, 0) / lowDays.length).toFixed(1)
      : '4.5';
  const avgMoodHigh =
    highDays.length > 0
      ? (highDays.reduce((s, d) => s + d.mood, 0) / highDays.length).toFixed(1)
      : '3.0';

  const maxBar = Math.max(
    ...state.dailySeries.map((d) => Math.max(d.screenMinutes, d.focusMinutes)),
    180
  );

  const shadeClass = (val: number) => {
    if (val === 0) return 'bg-[#ECEFF0] dark:bg-[#19211F]';
    if (val === 1) return 'bg-[#C4DBD1] dark:bg-[#234339]';
    if (val === 2) return 'bg-[#5A9E87] dark:bg-[#3F7B67]';
    return 'bg-[#154336] dark:bg-[#7EC0AA]';
  };

  const protectBand = (bandIdx: number) => {
    const start = BANDS[bandIdx];
    const hourNum = parseInt(start.slice(0, 2), 10);
    const endHour = String((hourNum + 2) % 24).padStart(2, '0');
    addSchedule({
      name: `Protect ${start} window`,
      startTime: start,
      endTime: `${endHour}:00`,
      days: [0, 1, 2, 3, 4],
      mode: 'timed',
      active: true,
      description: 'Created from peak distraction heatmap.',
    });
  };

  return (
    <div className="max-w-[1120px] mx-auto px-6 md:px-10 py-10 md:py-14 space-y-16">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-mono text-[12px] text-[#1E5E4B] dark:text-[#7EC0AA]">
            Insights & Sleep Hygiene
          </p>
          <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold tracking-tight leading-[1.1] mt-2">
            Analytics & digital sunset
          </h1>
          <p className="text-[15px] text-[#555D66] dark:text-[#98A6A2] mt-2 leading-relaxed">
            Calm visibility into screen habits, distraction hot zones, mood shifts, and your nightly wind-down schedule.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={exportWorkspaceJson}
            className="h-10 px-4 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-white dark:bg-[#131918] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Backup JSON
          </button>
          <button
            type="button"
            onClick={resetAllData}
            className="h-10 px-4 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-white dark:bg-[#131918] text-[13px] font-medium inline-flex items-center gap-1.5 text-[#555D66] dark:text-[#98A6A2] hover:text-[#111417] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </section>

      {/* Reclaimed Time Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-8 border-y border-[#E2E5E8] dark:border-[#1E2725] py-10">
        <div>
          <p className="text-[13px] text-[#66707A] dark:text-[#98A6A2]">Projected yearly reclaimed</p>
          <p className="font-mono text-[40px] font-semibold tabular-nums text-[#1E5E4B] dark:text-[#7EC0AA] mt-1">
            {reclaimedYearlyHrs}h
          </p>
          <p className="text-[12.5px] text-[#66707A] dark:text-[#98A6A2] mt-1 tabular-nums">
            ≈ {(reclaimedYearlyHrs / 24).toFixed(1)} full waking days / year
          </p>
        </div>
        <div>
          <p className="text-[13px] text-[#66707A] dark:text-[#98A6A2]">Weekly deep focus</p>
          <p className="font-mono text-[40px] font-semibold tabular-nums mt-1">
            {(totalFocusMin / 60).toFixed(1)}h
          </p>
          <p className="text-[12.5px] text-[#66707A] dark:text-[#98A6A2] mt-1 tabular-nums">
            {state.sessions.length} logged sessions
          </p>
        </div>
        <div>
          <p className="text-[13px] text-[#66707A] dark:text-[#98A6A2]">Avg daily screen time</p>
          <p className="font-mono text-[40px] font-semibold tabular-nums mt-1">
            {Math.floor(avgScreenMin / 60)}h {String(avgScreenMin % 60).padStart(2, '0')}m
          </p>
          <p className="text-[12.5px] text-[#66707A] dark:text-[#98A6A2] mt-1 tabular-nums">
            Goal: {(state.dailyGoalMinutes / 60).toFixed(1)}h / day
          </p>
        </div>
      </section>

      {/* Weekly Chart + Mood Correlation */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.65fr] gap-10">
        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[20px] font-bold tracking-tight">Screen time vs. deep focus</h2>
            <div className="flex items-center gap-4 text-[12px] text-[#66707A] dark:text-[#98A6A2]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#1E5E4B] dark:bg-[#7EC0AA]" /> Focus
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#C7CED5] dark:bg-[#2F3D39]" /> Screen
              </span>
            </div>
          </div>

          <div className="flex items-end justify-between gap-3 h-52 pt-4">
            {state.dailySeries.map((d) => (
              <div key={d.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className="w-full flex items-end justify-center gap-1 h-40">
                  <div
                    className="w-3 sm:w-4 rounded-t-md bg-[#1E5E4B] dark:bg-[#7EC0AA] transition-all"
                    style={{ height: `${Math.max(6, (d.focusMinutes / maxBar) * 100)}%` }}
                    title={`Focus: ${d.focusMinutes}m`}
                  />
                  <div
                    className="w-3 sm:w-4 rounded-t-md bg-[#C7CED5] dark:bg-[#2F3D39] transition-all"
                    style={{ height: `${Math.max(6, (d.screenMinutes / maxBar) * 100)}%` }}
                    title={`Screen: ${d.screenMinutes}m`}
                  />
                </div>
                <span className="font-mono text-[11px] text-[#66707A] dark:text-[#98A6A2]">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <h2 className="text-[20px] font-bold tracking-tight">Mood correlation</h2>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-[13px]">
                  <span>Under 2h 30m</span>
                  <span className="font-mono font-semibold text-[#1E5E4B] dark:text-[#7EC0AA] tabular-nums">
                    {avgMoodLow} / 5
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#ECEEF0] dark:bg-[#1E2725] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1E5E4B] dark:bg-[#7EC0AA]"
                    style={{ width: `${(Number(avgMoodLow) / 5) * 100}%` }}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-[13px]">
                  <span>Over 2h 30m</span>
                  <span className="font-mono font-semibold text-[#66707A] dark:text-[#98A6A2] tabular-nums">
                    {avgMoodHigh} / 5
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#ECEEF0] dark:bg-[#1E2725] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#8D96A0] dark:bg-[#495753]"
                    style={{ width: `${(Number(avgMoodHigh) / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-[#ECEEF0] dark:border-[#232D2B] space-y-3">
            <p className="text-[12.5px] font-medium text-[#555D66] dark:text-[#98A6A2]">
              Update today’s check-in
            </p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={15}
                max={600}
                value={checkScreen}
                onChange={(e) => setCheckScreen(Number(e.target.value))}
                aria-label="Screen minutes today"
                className="w-20 h-9 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-2.5 text-[12.5px] font-mono"
              />
              <select
                value={checkMood}
                onChange={(e) => setCheckMood(Number(e.target.value))}
                aria-label="Mood rating today"
                className="flex-1 h-9 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-2 text-[12.5px]"
              >
                <option value={5}>Mood 5 — Clear</option>
                <option value={4}>Mood 4 — Calm</option>
                <option value={3}>Mood 3 — Neutral</option>
                <option value={2}>Mood 2 — Scattered</option>
                <option value={1}>Mood 1 — Drained</option>
              </select>
              <button
                type="button"
                onClick={() => logManualCheckIn(checkScreen, checkMood)}
                className="h-9 px-3 rounded-lg bg-[#111417] dark:bg-white text-white dark:text-[#111417] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Log
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Peak Distraction Heatmap + Bedtime Digital Sunset */}
      <section id="heatmap-sunset" className="grid grid-cols-1 lg:grid-cols-2 gap-10 pb-8 scroll-mt-24">
        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-8 space-y-6">
          <div>
            <h2 className="text-[20px] font-bold tracking-tight">Peak distraction heatmap</h2>
            <p className="text-[13.5px] text-[#555D66] dark:text-[#98A6A2] mt-1">
              Click any time row label to create a recurring focus shield for that window.
            </p>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-[62px_repeat(7,1fr)] gap-2 text-[11px] font-mono text-[#7C8590]">
              <div />
              {DAYS.map((d, i) => (
                <div key={i} className="text-center">{d}</div>
              ))}
            </div>
            {state.heatmap.map((row, r) => (
              <div key={BANDS[r]} className="grid grid-cols-[62px_repeat(7,1fr)] gap-2 items-center">
                <button
                  type="button"
                  onClick={() => protectBand(r)}
                  className="text-left font-mono text-[11px] text-[#555D66] dark:text-[#98A6A2] hover:text-[#1E5E4B] dark:hover:text-[#7EC0AA] cursor-pointer"
                  title={`Protect ${BANDS[r]} window`}
                >
                  {BANDS[r]}
                </button>
                {row.map((val, c) => (
                  <div
                    key={c}
                    className={`h-8 rounded-lg ${shadeClass(val)} transition-opacity`}
                    title={`${DAYS[c]} ${BANDS[r]} · Intensity ${val}/3`}
                  />
                ))}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2 text-[11px] text-[#66707A] dark:text-[#98A6A2]">
            <span>Calm</span>
            {[0, 1, 2, 3].map((v) => (
              <span key={v} className={`w-3.5 h-3.5 rounded ${shadeClass(v)}`} />
            ))}
            <span>Peak impulse</span>
          </div>
        </div>

        {/* Bedtime Digital Sunset Config */}
        <div className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl overflow-hidden flex flex-col">
          <div className="relative h-36 bg-[#0F171A] overflow-hidden shrink-0">
            <img
              src={ASSETS.eveningDusk}
              alt="Still dusk ocean horizon"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A1113]/85 via-[#0A1113]/40 to-[#0A1113]/25" />
            <div className="absolute inset-x-7 bottom-5 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[12px] text-[#9DD4C2] flex items-center gap-1.5">
                  <Moon className="w-3.5 h-3.5" /> Bedtime wind-down
                </p>
                <h2 className="text-[22px] font-bold tracking-tight text-white mt-0.5">
                  Digital sunset
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (state.bedtime.enabled && sunsetAmbient !== 'silence') {
                    calmAudio.stop(450);
                    setSunsetAmbient('silence');
                  }
                  updateBedtime({ enabled: !state.bedtime.enabled });
                }}
                className={`h-9 px-3.5 rounded-xl text-[12.5px] font-semibold cursor-pointer ${
                  state.bedtime.enabled
                    ? 'bg-white text-[#111417]'
                    : 'bg-white/15 border border-white/25 text-white'
                }`}
              >
                {state.bedtime.enabled ? 'Enabled' : 'Paused'}
              </button>
            </div>
          </div>

          <div className="p-8 space-y-6 flex-1">
            {/* Evening Soundscape Selector */}
            <div className="space-y-2.5 pb-5 border-b border-[#ECEEF0] dark:border-[#232D2B]">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#555D66] dark:text-[#98A6A2] font-medium flex items-center gap-1.5">
                  {sunsetAmbient === 'silence' ? (
                    <VolumeX className="w-3.5 h-3.5 text-[#7C8590]" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-[#1E5E4B] dark:text-[#7EC0AA]" />
                  )}
                  Evening soundscape
                </span>
                <span className="font-mono text-[11.5px] text-[#66707A] dark:text-[#98A6A2] tabular-nums">
                  {sunsetAmbient === 'delta'
                    ? '2.5 Hz binaural'
                    : sunsetAmbient === 'forest'
                    ? 'Forest wind'
                    : sunsetAmbient === 'rain'
                    ? 'Soft rain'
                    : 'Off'}
                </span>
              </div>
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 bg-[#FAFBFB] dark:bg-[#0E1413] border border-[#DCE0E4] dark:border-[#2C3835] rounded-xl p-1"
                role="group"
                aria-label="Bedtime wind-down ambient soundscape"
              >
                {([
                  { id: 'silence' as const, label: 'Silence' },
                  { id: 'rain' as const, label: 'Rain' },
                  { id: 'forest' as const, label: 'Forest wind' },
                  { id: 'delta' as const, label: 'Delta waves' },
                ]).map((opt) => {
                  const active = sunsetAmbient === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectSunsetAmbient(opt.id)}
                      className={`h-9 px-2.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? opt.id === 'silence'
                            ? 'bg-[#111417] dark:bg-white text-white dark:text-[#111417] font-semibold'
                            : 'bg-[#1E5E4B] dark:bg-[#7EC0AA] text-white dark:text-[#0B1411] font-semibold'
                          : 'text-[#555D66] dark:text-[#98A6A2] hover:text-[#111417] dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {sunsetAmbient === 'delta' && (
                <p className="text-[11.5px] text-[#66707A] dark:text-[#98A6A2]">
                  Headphones recommended for stereo 2.5 Hz delta waves. Fades out gently when leaving this view.
                </p>
              )}
            </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-[12px] text-[#66707A] dark:text-[#98A6A2]">Sunset start</span>
              <input
                type="time"
                value={state.bedtime.sunsetStart}
                onChange={(e) => updateBedtime({ sunsetStart: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-3 font-mono text-[14px]"
              />
            </label>
            <label className="space-y-1.5 block">
              <span className="text-[12px] text-[#66707A] dark:text-[#98A6A2]">Morning release</span>
              <input
                type="time"
                value={state.bedtime.morningRelease}
                onChange={(e) => updateBedtime({ morningRelease: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#DCE0E4] dark:border-[#2C3835] bg-[#FAFBFB] dark:bg-[#0E1413] px-3 font-mono text-[14px]"
              />
            </label>
          </div>

          <label className="space-y-2 block">
            <div className="flex justify-between text-[13px]">
              <span className="text-[#555D66] dark:text-[#98A6A2]">Grayscale fade lead time</span>
              <span className="font-mono font-semibold tabular-nums">{state.bedtime.grayscaleLeadMinutes} min before</span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              step={10}
              value={state.bedtime.grayscaleLeadMinutes}
              onChange={(e) => updateBedtime({ grayscaleLeadMinutes: Number(e.target.value) })}
              className="w-full accent-[#1E5E4B] dark:accent-[#7EC0AA] cursor-pointer"
            />
          </label>

          <label className="space-y-2 block pt-3 border-t border-[#ECEEF0] dark:border-[#232D2B]">
            <div className="flex justify-between text-[13px]">
              <span className="text-[#555D66] dark:text-[#98A6A2]">Daily screen-time budget</span>
              <span className="font-mono font-semibold tabular-nums">
                {(state.dailyGoalMinutes / 60).toFixed(1)} hrs
              </span>
            </div>
            <input
              type="range"
              min={60}
              max={300}
              step={15}
              value={state.dailyGoalMinutes}
              onChange={(e) => updateDailyGoal(Number(e.target.value))}
              className="w-full accent-[#1E5E4B] dark:accent-[#7EC0AA] cursor-pointer"
            />
          </label>

          {/* Dusk Visual Dimming & Monochrome Controls */}
          <div className="pt-4 border-t border-[#ECEEF0] dark:border-[#232D2B] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-[13px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.bedtime.sunsetDimming !== false}
                  onChange={(e) => updateBedtime({ sunsetDimming: e.target.checked })}
                  className="w-4 h-4 accent-[#1E5E4B] dark:accent-[#7EC0AA]"
                />
                <span>Evening dusk dimming</span>
              </label>
              <label className="flex items-center gap-2 text-[13px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(state.bedtime.sunsetMonochrome)}
                  onChange={(e) => updateBedtime({ sunsetMonochrome: e.target.checked })}
                  className="w-4 h-4 accent-[#1E5E4B] dark:accent-[#7EC0AA]"
                />
                <span>Monochrome filter</span>
              </label>
            </div>
            <button
              type="button"
              onClick={() => updateBedtime({ previewSunsetNow: !state.bedtime.previewSunsetNow })}
              className={`w-full h-10 rounded-xl border text-[12.5px] font-semibold transition-colors cursor-pointer ${
                isDigitalSunsetActive
                  ? 'bg-[#111417] dark:bg-white border-transparent text-white dark:text-[#111417]'
                  : 'bg-[#FAFBFB] dark:bg-[#0E1413] border-[#DCE0E4] dark:border-[#2C3835] text-[#111417] dark:text-[#E5ECE9] hover:border-[#1E5E4B]'
              }`}
            >
              {state.bedtime.previewSunsetNow
                ? 'Exit sunset filter preview'
                : isDigitalSunsetActive
                ? 'Digital sunset currently active'
                : 'Preview evening dusk filter now'}
            </button>
          </div>
          </div>
        </div>
      </section>

      {/* Recent Intercept Activity Ledger */}
      <section className="bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] rounded-3xl p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[20px] font-bold tracking-tight">Recent intercept log</h2>
          {topTriggers.length > 0 && (
            <p className="font-mono text-[12px] text-[#66707A] dark:text-[#98A6A2] tabular-nums">
              Triggers: {topTriggers.map(([t, c]) => `${t} (${c})`).join(' · ')}
            </p>
          )}
        </div>
        {state.intercepts.length === 0 ? (
          <p className="text-[14px] text-[#66707A] dark:text-[#98A6A2]">
            No intercepts logged yet. Run a Live Intercept Simulation or detox ritual to record activity.
          </p>
        ) : (
          <div className="divide-y divide-[#ECEEF0] dark:divide-[#1E2725]">
            {state.intercepts.slice(0, 8).map((log) => (
              <div key={log.id} className="py-3.5 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
                  <div>
                    <span className="font-semibold">{log.appName}</span>
                    <span className="text-[#7C8590] mx-2">·</span>
                    <span className="text-[#555D66] dark:text-[#98A6A2]">{log.technique}</span>
                    {log.trigger && (
                      <>
                        <span className="text-[#7C8590] mx-2">·</span>
                        <span className="font-mono text-[12px] text-[#1E5E4B] dark:text-[#7EC0AA]">
                          {log.trigger}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-4 font-mono text-[12px] tabular-nums">
                    <span className="text-[#7C8590]">{log.waitSeconds}s wait</span>
                    <span
                      className={
                        log.outcome === 'dismissed'
                          ? 'text-[#1E5E4B] dark:text-[#7EC0AA] font-semibold'
                          : 'text-[#66707A] dark:text-[#98A6A2]'
                      }
                    >
                      {log.outcome === 'dismissed' ? 'Deflected' : 'Continued'}
                    </span>
                  </div>
                </div>
                {(log.note || log.offlineSwap) && (
                  <p className="text-[12px] text-[#66707A] dark:text-[#98A6A2]">
                    {log.note ? `“${log.note}”` : ''}
                    {log.note && log.offlineSwap ? ' · ' : ''}
                    {log.offlineSwap ? `Offline swap: ${log.offlineSwap}` : ''}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
