import React, { useState } from 'react';
import { ChevronRight, Check, Bell, Download, Shield, Trash2 } from 'lucide-react';
import { StatusBar, HomeIndicator, MobileTabBar, MiniHeader, MobileToggle, ProgressRing } from './ScreenShared';

export function Screen47WidgetsPreview() {
  const [darkWidget, setDarkWidget] = useState(false);
  const surface = darkWidget ? 'bg-[#111514] border-white/12 text-white' : 'bg-white border-[#E2E5E8] text-[#111417]';
  return (
    <div className="flex flex-col h-full w-full bg-[#ECEFEF] text-[#111417]">
      <StatusBar />
      <MiniHeader
        title="Widgets"
        subtitle="Passive awareness at a glance"
        right={
          <button
            type="button"
            onClick={() => setDarkWidget((d) => !d)}
            className="text-[11px] font-semibold text-[#1E5E4B]"
          >
            {darkWidget ? 'Light' : 'Dark'}
          </button>
        }
      />
      <div className="flex-1 px-5 space-y-3.5 pt-1">
        <div className="grid grid-cols-2 gap-3">
          <div className={`rounded-2xl border p-3.5 aspect-square flex flex-col justify-between ${surface}`}>
            <span className="text-[9.5px] font-mono opacity-65">Today</span>
            <ProgressRing size={62} stroke={5} progress={0.44} dark={darkWidget}>
              <span className="text-[11px] font-mono font-bold tabular-nums">1h 06m</span>
            </ProgressRing>
            <span className="text-[9.5px] opacity-65">Goal 2h 30m</span>
          </div>
          <div className={`rounded-2xl border p-3.5 aspect-square flex flex-col justify-between ${surface}`}>
            <span className="text-[9.5px] font-mono opacity-65">Streak</span>
            <span className="text-[32px] font-bold font-mono tabular-nums text-[#4D9E85]">12d</span>
            <span className="text-[9.5px] opacity-65">2 grace left</span>
          </div>
        </div>

        <div className={`rounded-2xl border p-4 flex items-center justify-between ${surface}`}>
          <div>
            <p className="text-[10px] font-mono opacity-65">Core Shield</p>
            <p className="text-[14px] font-bold mt-0.5">Active until 12:30 PM</p>
            <p className="text-[10px] opacity-60 mt-0.5">11 apps paused · 4 urges blocked</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-[#1E5E4B] text-white flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-xl bg-[#1A201E] text-white px-4 py-3 flex items-center justify-between">
          <span className="text-[10.5px] text-white/70">Lock screen strip</span>
          <span className="font-mono text-[11px] tabular-nums text-[#89C2AE]">1h 06m · 12d streak</span>
        </div>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen48CalmPaywall() {
  const [annual, setAnnual] = useState(true);
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <div className="flex-1 px-5 pt-3 flex flex-col">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-mono text-[#1E5E4B]">Calm Pass</p>
          <span className="text-[11px] text-[#7C8590]">Close</span>
        </div>
        <h3 className="text-[22px] font-bold tracking-tight leading-tight mt-1">
          Simple pricing, zero tricks.
        </h3>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2F4F5] rounded-xl mt-4">
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`py-1.5 rounded-lg text-[11.5px] font-semibold ${annual ? 'bg-white shadow-sm text-[#111417]' : 'text-[#66707A]'}`}
          >
            Annual ($39/yr)
          </button>
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`py-1.5 rounded-lg text-[11.5px] font-semibold ${!annual ? 'bg-white shadow-sm text-[#111417]' : 'text-[#66707A]'}`}
          >
            Monthly ($6/mo)
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-[#F6F7F7] p-4 space-y-2.5 text-[11.5px]">
          <p className="font-semibold text-[#111417]">How your 7-day trial works</p>
          <div className="flex justify-between">
            <span className="text-[#555D66]">Today</span>
            <span className="font-medium text-[#111417]">Full access · $0.00</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#555D66]">Day 5</span>
            <span className="font-medium text-[#111417]">Friendly renewal reminder</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#555D66]">Day 7</span>
            <span className="font-mono text-[#1E5E4B]">{annual ? '$3.25 / mo' : '$6.00 / mo'}</span>
          </div>
        </div>

        <div className="mt-4 space-y-2 text-[12px]">
          {[
            'Unlimited schedules & geofences',
            'Strict anti-bypass lock mode',
            'Shared study rooms & partner link',
          ].map((f) => (
            <div key={f} className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[#1E5E4B] stroke-[2.5]" />
              <span>{f}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="px-5 pb-2 space-y-2">
        <button type="button" className="w-full h-11 rounded-xl bg-[#1E5E4B] text-white text-[13px] font-semibold">
          Start 7-day free trial
        </button>
        <p className="text-center text-[10px] text-[#7C8590]">Cancel anytime · Restore purchase</p>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen49NotificationSettings() {
  const [digest, setDigest] = useState(true);
  const [nudge, setNudge] = useState(true);
  const [streakPing, setStreakPing] = useState(false);
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader title="Notifications" subtitle="Designed to stay quiet" />

      <div className="flex-1 px-5 space-y-3">
        <div className="bg-white rounded-2xl border border-[#E2E5E8] p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#E8F1ED] text-[#1E5E4B] flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[12.5px] font-semibold">Max 2 alerts per day</p>
            <p className="text-[10.5px] text-[#66707A]">We never send marketing pushes</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E5E8] divide-y divide-[#ECEEF0]">
          <div className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[12.5px] font-semibold">Evening summary</p>
              <p className="text-[10.5px] font-mono text-[#66707A]">Sent at 8:30 PM</p>
            </div>
            <MobileToggle checked={digest} onChange={setDigest} />
          </div>
          <div className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[12.5px] font-semibold">Rule start heads-up</p>
              <p className="text-[10.5px] text-[#66707A]">5 minutes before shield</p>
            </div>
            <MobileToggle checked={nudge} onChange={setNudge} />
          </div>
          <div className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[12.5px] font-semibold">Streak reminder</p>
              <p className="text-[10.5px] text-[#66707A]">Off by default</p>
            </div>
            <MobileToggle checked={streakPing} onChange={setStreakPing} />
          </div>
        </div>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen50ProfilePreferences() {
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <div className="px-5 pt-3 pb-4 flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-[#111417] text-white text-[14px] font-bold flex items-center justify-center">
          AR
        </div>
        <div>
          <h3 className="text-[17px] font-bold leading-tight">Arjun Rao</h3>
          <p className="text-[11px] text-[#66707A]">Local-only vault · Calm Pass</p>
        </div>
      </div>

      <div className="flex-1 px-5 space-y-3">
        <div className="bg-white rounded-2xl border border-[#E2E5E8] divide-y divide-[#ECEEF0]">
          {[
            { label: 'Appearance', val: 'Auto (Dusk OLED)' },
            { label: 'Screen Time API', val: 'Connected' },
            { label: 'Grace days', val: '3 / month' },
          ].map((row) => (
            <div key={row.label} className="px-3.5 py-3 flex items-center justify-between text-[12.5px]">
              <span className="font-medium">{row.label}</span>
              <span className="text-[11.5px] text-[#66707A] flex items-center gap-1">
                {row.val}
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E5E8] divide-y divide-[#ECEEF0]">
          <div className="px-3.5 py-3 flex items-center gap-2.5 text-[12.5px] font-medium">
            <Download className="w-4 h-4 text-[#1E5E4B]" />
            <span>Export focus history (CSV)</span>
          </div>
          <div className="px-3.5 py-3 flex items-center gap-2.5 text-[12.5px] font-medium text-[#7B3430]">
            <Trash2 className="w-4 h-4" />
            <span>Reset all local data</span>
          </div>
        </div>
      </div>
      <MobileTabBar active="profile" />
    </div>
  );
}
