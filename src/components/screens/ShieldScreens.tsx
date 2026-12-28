import React, { useState } from 'react';
import { Search, Plus, Lock, ShieldAlert, Delete, Globe, Check } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { StatusBar, HomeIndicator, MobileTabBar, MobileToggle, AppGlyph, MiniHeader } from './ScreenShared';

export function Screen15ShieldedApps() {
  const initialApps = [
    { id: 'ig', name: 'Instagram', usage: '1h 12m/day', glyph: 'social' as const, on: true },
    { id: 'tt', name: 'TikTok', usage: '54m/day', glyph: 'video' as const, on: true },
    { id: 'x', name: 'X / Twitter', usage: '38m/day', glyph: 'news' as const, on: true },
    { id: 'yt', name: 'YouTube', usage: '31m/day', glyph: 'video' as const, on: false },
    { id: 'sh', name: 'Shopping App', usage: '18m/day', glyph: 'shop' as const, on: true },
    { id: 'gm', name: 'Casual Game', usage: '14m/day', glyph: 'game' as const, on: false },
  ];
  const [state, setState] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(initialApps.map((a) => [a.id, a.on]))
  );

  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader title="App Shield" subtitle="4 of 6 high-use apps locked" />
      <div className="px-5 mb-3">
        <div className="flex items-center gap-2 bg-white border border-[#E2E5E8] rounded-xl px-3 h-9 text-[12px] text-[#7C8590]">
          <Search className="w-3.5 h-3.5" />
          <span>Search installed apps</span>
        </div>
      </div>
      <div className="flex-1 px-5 space-y-2 overflow-hidden">
        {initialApps.map((app) => (
          <div key={app.id} className="flex items-center justify-between bg-white rounded-xl border border-[#E5E8EC] px-3 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <AppGlyph kind={app.glyph} size="sm" />
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold truncate">{app.name}</p>
                <p className="text-[10px] font-mono text-[#7C8590] tabular-nums">{app.usage}</p>
              </div>
            </div>
            <MobileToggle
              checked={state[app.id]}
              onChange={(v) => setState((prev) => ({ ...prev, [app.id]: v }))}
            />
          </div>
        ))}
      </div>
      <MobileTabBar active="shield" />
    </div>
  );
}

export function Screen16CategoryGroups() {
  const groups = [
    { name: 'Short-form video', count: '4 apps', active: true, glyph: 'video' as const },
    { name: 'Social feeds', count: '5 apps', active: true, glyph: 'social' as const },
    { name: 'News & forums', count: '3 apps', active: true, glyph: 'news' as const },
    { name: 'Shopping & deals', count: '4 apps', active: false, glyph: 'shop' as const },
    { name: 'Games', count: '2 apps', active: true, glyph: 'game' as const },
  ];
  const [on, setOn] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.map((g) => [g.name, g.active]))
  );

  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <MiniHeader
        title="Block groups"
        subtitle="Bundle distractions together"
        right={
          <div className="w-8 h-8 rounded-full bg-[#111417] text-white flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
        }
      />
      <div className="flex-1 px-5 space-y-2.5">
        {groups.map((g) => (
          <div
            key={g.name}
            className="flex items-center justify-between p-3 rounded-2xl border border-[#E5E8EC] bg-[#FAFBFB]"
          >
            <div className="flex items-center gap-3">
              <AppGlyph kind={g.glyph} />
              <div>
                <p className="text-[13px] font-semibold">{g.name}</p>
                <p className="text-[10.5px] text-[#66707A]">{g.count} · {on[g.name] ? 'Shielded' : 'Allowed'}</p>
              </div>
            </div>
            <MobileToggle
              checked={on[g.name]}
              onChange={(v) => setOn((p) => ({ ...p, [g.name]: v }))}
            />
          </div>
        ))}
      </div>
      <div className="px-5 py-3 text-[11px] text-[#66707A] text-center">
        Work essentials stay unlocked automatically
      </div>
      <MobileTabBar active="shield" />
    </div>
  );
}

export function Screen17HardVsSoftMode() {
  const [mode, setMode] = useState<'gentle' | 'timed' | 'strict'>('timed');
  const modes = [
    {
      id: 'gentle' as const,
      title: 'Gentle pause',
      sub: '6-second breath before opening',
      strength: '1 / 3',
    },
    {
      id: 'timed' as const,
      title: 'Timed allowance',
      sub: '3 opens per day, 5 mins each',
      strength: '2 / 3',
    },
    {
      id: 'strict' as const,
      title: 'Hard lock',
      sub: 'Zero access until schedule ends',
      strength: '3 / 3',
    },
  ];
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader title="Friction level" subtitle="Choose how firm shields feel" />
      <div className="flex-1 px-5 space-y-3 pt-1">
        {modes.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                active ? 'bg-white border-[#1E5E4B]' : 'bg-white/70 border-[#E2E5E8]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-bold">{m.title}</span>
                <span className="text-[10.5px] font-mono text-[#1E5E4B]">{m.strength}</span>
              </div>
              <p className="text-[11.5px] text-[#555D66] mt-1">{m.sub}</p>
              <div className="flex gap-1.5 mt-3">
                {[1, 2, 3].map((lvl) => (
                  <div
                    key={lvl}
                    className={`h-1 flex-1 rounded-full ${
                      (m.id === 'gentle' && lvl <= 1) ||
                      (m.id === 'timed' && lvl <= 2) ||
                      m.id === 'strict'
                        ? 'bg-[#1E5E4B]'
                        : 'bg-[#E5E8EC]'
                    }`}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
      <div className="px-5 pb-2">
        <button type="button" className="w-full h-11 rounded-xl bg-[#111417] text-white text-[13px] font-semibold">
          Apply to Core Shield
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen18StrictLock() {
  const [antiDelete, setAntiDelete] = useState(true);
  const [blockEdits, setBlockEdits] = useState(true);
  return (
    <div className="flex flex-col h-full w-full bg-[#0F1312] text-white">
      <StatusBar dark />
      <div className="px-5 pt-3 flex-1 flex flex-col">
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#89C2AE]">
          <Lock className="w-5 h-5" />
        </div>
        <h3 className="text-[22px] font-bold tracking-tight mt-4">Strict lock mode</h3>
        <p className="text-[12px] text-white/60 mt-1.5 leading-relaxed">
          Prevents impulsive overrides during active deep-work or bedtime rules.
        </p>

        <div className="mt-6 space-y-3">
          <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-[12.5px] font-semibold">Prevent app deletion</p>
              <p className="text-[10.5px] text-white/55">Until timer completes</p>
            </div>
            <MobileToggle checked={antiDelete} onChange={setAntiDelete} dark />
          </div>
          <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between">
            <div>
              <p className="text-[12.5px] font-semibold">Lock schedule edits</p>
              <p className="text-[10.5px] text-white/55">24-hour cooling-off window</p>
            </div>
            <MobileToggle checked={blockEdits} onChange={setBlockEdits} dark />
          </div>
          <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-between">
            <span className="text-[12px] text-white/75">Lock duration</span>
            <span className="text-[12px] font-mono text-[#89C2AE]">Until 6:30 AM</span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-2 space-y-2">
        <button type="button" className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold">
          Commit to strict lock
        </button>
        <p className="text-center text-[10px] text-white/45">Emergency calls remain accessible</p>
      </div>
      <HomeIndicator dark />
    </div>
  );
}

export function Screen19ActiveIntercept() {
  return (
    <div className="relative flex flex-col h-full w-full bg-[#101715] text-white overflow-hidden">
      <img
        src={ASSETS.rainWindow}
        alt="Calm rain droplets on frosted glass"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-65"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1114]/65 via-[#0A1114]/55 to-[#090F12]/90" />
      <div className="relative z-10 flex flex-col h-full">
        <StatusBar dark />
        <div className="flex-1 px-6 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#1E5E4B]/55 backdrop-blur-sm border border-[#9DD4C2]/40 flex items-center justify-center text-[#9DD4C2]">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <p className="text-[11px] font-mono text-[#9DD4C2] mt-5">Instagram is paused</p>
          <h3 className="text-[24px] font-bold tracking-tight leading-tight mt-2">
            Stay with what matters right now.
          </h3>
          <p className="text-[12px] text-white/75 mt-3 leading-relaxed">
            Attempt #4 today · Your Deep Work rule ends at 12:30 PM.
          </p>

          <div className="mt-8 w-full space-y-2.5">
            <button type="button" className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold">
              Close app
            </button>
            <button type="button" className="w-full py-2.5 text-[12px] text-white/75 font-medium">
              Request 5-minute pass
            </button>
          </div>
        </div>
        <HomeIndicator dark />
      </div>
    </div>
  );
}

export function Screen20EmergencyPin() {
  const [pin, setPin] = useState('42');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
  const tap = (k: string) => {
    if (k === 'del') setPin((p) => p.slice(0, -1));
    else if (k && pin.length < 4) setPin((p) => p + k);
  };
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <div className="px-5 pt-6 text-center">
        <p className="text-[11px] font-mono text-[#66707A]">Cooling-off gate</p>
        <h3 className="text-[20px] font-bold tracking-tight mt-1">Enter unlock passcode</h3>
        <p className="text-[11.5px] text-[#66707A] mt-1">Takes 30s delay before opening</p>

        <div className="flex justify-center gap-4 mt-7">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-3.5 h-3.5 rounded-full border transition-colors ${
                i < pin.length ? 'bg-[#1E5E4B] border-[#1E5E4B]' : 'border-[#CBD1D8]'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-end px-8 pb-6">
        <div className="grid grid-cols-3 gap-y-3 gap-x-5 w-full">
          {keys.map((k, idx) =>
            k === '' ? (
              <div key={idx} />
            ) : (
              <button
                key={idx}
                type="button"
                onClick={() => tap(k)}
                className="h-12 rounded-full bg-[#F4F5F6] text-[18px] font-semibold font-mono flex items-center justify-center active:bg-[#E2E5E8]"
              >
                {k === 'del' ? <Delete className="w-4 h-4" /> : k}
              </button>
            )
          )}
        </div>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen21WebsiteBlocker() {
  const [domains, setDomains] = useState([
    { host: 'reddit.com', active: true },
    { host: 'x.com', active: true },
    { host: 'youtube.com/shorts', active: true },
    { host: 'news.ycombinator.com', active: false },
    { host: 'instagram.com', active: true },
  ]);
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader title="Web blocker" subtitle="Safari & Chrome extension active" />
      <div className="px-5 mb-3">
        <div className="flex items-center gap-2 bg-white border border-[#E2E5E8] rounded-xl px-3 h-10">
          <Globe className="w-3.5 h-3.5 text-[#7C8590]" />
          <span className="text-[12px] text-[#7C8590] flex-1">Add domain or path…</span>
          <span className="text-[11px] font-semibold text-[#1E5E4B]">Add</span>
        </div>
      </div>

      <div className="flex-1 px-5 space-y-2">
        {domains.map((d, idx) => (
          <div key={d.host} className="bg-white border border-[#E5E8EC] rounded-xl px-3.5 py-3 flex items-center justify-between">
            <span className="text-[12px] font-mono text-[#111417] truncate">{d.host}</span>
            <MobileToggle
              checked={d.active}
              onChange={(v) =>
                setDomains((prev) => prev.map((x, i) => (i === idx ? { ...x, active: v } : x)))
              }
            />
          </div>
        ))}
        <div className="pt-2 flex items-center gap-1.5 text-[11px] text-[#1E5E4B] font-medium">
          <Check className="w-3.5 h-3.5" />
          <span>Blocks short-video web embeds</span>
        </div>
      </div>
      <MobileTabBar active="shield" />
    </div>
  );
}
