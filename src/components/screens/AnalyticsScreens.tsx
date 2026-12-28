import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { StatusBar, HomeIndicator, MobileTabBar, MiniHeader, AppGlyph } from './ScreenShared';

export function Screen34DailyUsage() {
  const [day, setDay] = useState<'Today' | 'Yesterday'>('Today');
  const bars = day === 'Today' ? [12, 24, 18, 36, 14, 8, 28, 16] : [18, 32, 40, 22, 28, 44, 38, 26];
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader
        title="Usage"
        subtitle={day === 'Today' ? '34m below daily goal' : '22m above daily goal'}
        right={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setDay('Yesterday')}
              className="w-7 h-7 rounded-lg bg-white border border-[#E2E5E8] flex items-center justify-center"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setDay('Today')}
              className="w-7 h-7 rounded-lg bg-white border border-[#E2E5E8] flex items-center justify-center"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        }
      />

      <div className="px-5">
        <div className="bg-white rounded-2xl border border-[#E2E5E8] p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-[28px] font-bold font-mono tabular-nums">
              {day === 'Today' ? '1h 56m' : '2h 52m'}
            </span>
            <span className="text-[11px] font-medium text-[#1E5E4B]">{day}</span>
          </div>
          <div className="flex items-end justify-between h-24 gap-1.5 mt-4 pt-2 border-t border-dashed border-[#D6DCE0]">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t-md ${h > 30 ? 'bg-[#111417]' : 'bg-[#1E5E4B]'}`}
                  style={{ height: `${h * 1.9}px` }}
                />
                <span className="text-[8.5px] font-mono text-[#7C8590]">{8 + i * 2}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 px-5 pt-4 space-y-2">
        {[
          { name: 'Instagram', time: day === 'Today' ? '31m' : '58m', glyph: 'social' as const },
          { name: 'YouTube', time: day === 'Today' ? '26m' : '42m', glyph: 'video' as const },
          { name: 'Messages', time: day === 'Today' ? '19m' : '24m', glyph: 'chat' as const },
        ].map((r) => (
          <div key={r.name} className="bg-white rounded-xl border border-[#E5E8EC] px-3 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <AppGlyph kind={r.glyph} size="sm" />
              <span className="text-[12.5px] font-medium">{r.name}</span>
            </div>
            <span className="font-mono text-[11.5px] text-[#555D66] tabular-nums">{r.time}</span>
          </div>
        ))}
      </div>
      <MobileTabBar active="insights" />
    </div>
  );
}

export function Screen35WeeklyTrend() {
  const [range, setRange] = useState<'7D' | '30D' | '90D'>('7D');
  const poly =
    range === '7D'
      ? '10,85 52,70 94,76 136,48 178,54 220,30 262,22'
      : range === '30D'
      ? '10,92 52,82 94,65 136,72 178,44 220,38 262,26'
      : '10,98 52,88 94,74 136,60 178,48 220,34 262,18';
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <MiniHeader title="Focus trend" subtitle="Deep work hours vs. passive time" />

      <div className="px-5">
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#F2F4F5] rounded-xl">
          {(['7D', '30D', '90D'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                range === r ? 'bg-white text-[#111417] shadow-sm' : 'text-[#66707A]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-[#E5E8EC] p-4 bg-[#FAFBFB]">
          <p className="text-[11px] text-[#66707A]">Avg deep focus / day</p>
          <p className="text-[28px] font-bold font-mono tabular-nums text-[#1E5E4B] mt-0.5">
            {range === '7D' ? '3h 12m' : range === '30D' ? '2h 48m' : '2h 31m'}
          </p>
          <svg viewBox="0 0 272 110" className="w-full h-28 mt-3">
            <line x1="0" y1="30" x2="272" y2="30" stroke="#E6E9EC" strokeDasharray="3 3" />
            <line x1="0" y1="65" x2="272" y2="65" stroke="#E6E9EC" strokeDasharray="3 3" />
            <polyline
              points={poly}
              fill="none"
              stroke="#1E5E4B"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="262" cy={range === '7D' ? 22 : range === '30D' ? 26 : 18} r="4" fill="#1E5E4B" />
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <div className="p-3 rounded-xl bg-[#F6F7F7]">
            <p className="text-[10px] text-[#66707A]">Best day</p>
            <p className="text-[14px] font-bold mt-0.5">Thursday · 4h 20m</p>
          </div>
          <div className="p-3 rounded-xl bg-[#F6F7F7]">
            <p className="text-[10px] text-[#66707A]">Scrolling delta</p>
            <p className="text-[14px] font-bold text-[#1E5E4B] mt-0.5">-38% vs prior</p>
          </div>
        </div>
      </div>
      <div className="flex-1" />
      <MobileTabBar active="insights" />
    </div>
  );
}

export function Screen36PickupLog() {
  const slots = [
    { window: '07:00 – 09:00', count: 4, top: 'Weather, Mail' },
    { window: '09:00 – 12:00', count: 2, top: 'Protected block' },
    { window: '12:00 – 14:00', count: 9, top: 'Instagram, Chat' },
    { window: '14:00 – 18:00', count: 6, top: 'Slack, Calendar' },
    { window: '18:00 – 22:00', count: 11, top: 'YouTube, News' },
  ];
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader title="Pickup log" subtitle="32 unlocks · Longest gap 2h 18m" />

      <div className="flex-1 px-5 space-y-2.5">
        <div className="bg-white rounded-2xl border border-[#E2E5E8] p-4 flex items-center justify-between">
          <div>
            <p className="text-[10.5px] text-[#66707A]">First pickup</p>
            <p className="text-[18px] font-bold font-mono tabular-nums mt-0.5">07:14 AM</p>
          </div>
          <div className="h-8 w-px bg-[#ECEEF0]" />
          <div className="text-right">
            <p className="text-[10.5px] text-[#66707A]">Unlocks / hour</p>
            <p className="text-[18px] font-bold font-mono tabular-nums text-[#1E5E4B] mt-0.5">2.4</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E5E8] divide-y divide-[#ECEEF0]">
          {slots.map((s) => (
            <div key={s.window} className="px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-mono text-[#111417] tabular-nums">{s.window}</p>
                <p className="text-[10px] text-[#7C8590]">{s.top}</p>
              </div>
              <span className="font-mono text-[12px] font-semibold tabular-nums text-[#1E5E4B]">
                {s.count}×
              </span>
            </div>
          ))}
        </div>
      </div>
      <MobileTabBar active="insights" />
    </div>
  );
}

export function Screen37TimeReclaimed() {
  const [period, setPeriod] = useState<'Month' | 'Year'>('Year');
  return (
    <div className="relative flex flex-col h-full w-full bg-[#0E1312] text-white overflow-hidden">
      <img
        src={ASSETS.meadowGolden}
        alt="Golden morning mist meadow"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0E1512]/74 via-[#0E1512]/68 to-[#090F0C]/92" />
      <div className="relative z-10 flex flex-col h-full">
        <StatusBar dark />
        <div className="flex-1 px-5 pt-4 flex flex-col">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-mono text-[#9DD4C2]">Time reclaimed</p>
            <div className="flex gap-1 bg-black/30 border border-white/15 p-0.5 rounded-lg">
              {(['Month', 'Year'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-2.5 py-1 rounded-md text-[10px] font-semibold ${
                    period === p ? 'bg-white text-[#111417]' : 'text-white/75'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="py-7 border-b border-white/15">
            <p className="text-[52px] font-bold font-mono tabular-nums tracking-tight leading-none text-[#9DD4C2]">
              {period === 'Year' ? '642h' : '54h'}
            </p>
            <p className="text-[12px] text-white/80 mt-2">
              Equivalent to <span className="text-white font-semibold">{period === 'Year' ? '26.7 full days' : '2.2 full days'}</span> away from infinite feeds.
            </p>
          </div>

          <div className="mt-5 space-y-3.5 text-[12.5px]">
            {[
              { label: 'Full-length books read', val: period === 'Year' ? '38 books' : '3 books' },
              { label: 'Focused writing sessions', val: period === 'Year' ? '428 blocks' : '36 blocks' },
              { label: 'Outdoor evening walks', val: period === 'Year' ? '312 walks' : '26 walks' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between border-b border-white/12 pb-3">
                <span className="text-white/85">{row.label}</span>
                <span className="font-mono text-[#9DD4C2] tabular-nums">{row.val}</span>
              </div>
            ))}
          </div>

          <button type="button" className="mt-auto mb-3 w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold">
            Share summary
          </button>
        </div>
        <HomeIndicator dark />
      </div>
    </div>
  );
}

export function Screen38DistractionHeatmap() {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const matrix = [
    [0, 0, 1, 0, 0, 1, 2],
    [0, 1, 0, 0, 1, 2, 2],
    [2, 2, 1, 2, 1, 2, 1],
    [1, 0, 0, 1, 2, 1, 1],
    [2, 2, 3, 2, 3, 2, 2],
    [3, 3, 2, 3, 3, 3, 2],
  ];
  const shades = ['bg-[#EDF1EF]', 'bg-[#C4DBD1]', 'bg-[#5A9E87]', 'bg-[#154336]'];
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <MiniHeader title="Peak heatmap" subtitle="Impulse unlocks by hour" />
      <div className="px-5 flex-1">
        <div className="grid grid-cols-8 gap-1.5 items-center text-[9.5px] font-mono text-[#7C8590] mb-1.5">
          <div />
          {days.map((d, i) => (
            <div key={i} className="text-center">{d}</div>
          ))}
        </div>

        <div className="space-y-1.5">
          {matrix.map((row, r) => (
            <div key={r} className="grid grid-cols-8 gap-1.5 items-center">
              <span className="text-[9px] font-mono text-[#7C8590] tabular-nums">{7 + r * 3}h</span>
              {row.map((val, c) => (
                <div key={c} className={`aspect-square rounded-md ${shades[val]}`} />
              ))}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-1.5 mt-4 text-[9.5px] text-[#66707A]">
          <span>Low</span>
          {shades.map((s) => (
            <div key={s} className={`w-3 h-3 rounded ${s}`} />
          ))}
          <span>High</span>
        </div>

        <div className="mt-6 p-4 rounded-2xl bg-[#F2F7F5] border border-[#CFE0D8]">
          <p className="text-[12px] font-semibold text-[#154336]">Hot window detected</p>
          <p className="text-[11px] text-[#4C655B] mt-1">
            Most unlocks cluster between 9:00 PM and 11:30 PM on weeknights.
          </p>
          <button type="button" className="mt-3 w-full h-9 rounded-lg bg-[#1E5E4B] text-white text-[11.5px] font-semibold">
            Add Digital Sunset rule
          </button>
        </div>
      </div>
      <MobileTabBar active="insights" />
    </div>
  );
}

export function Screen39MoodCorrelation() {
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader title="Mood & screen" subtitle="Based on 28 daily check-ins" />

      <div className="flex-1 px-5 space-y-3">
        <div className="bg-white rounded-2xl border border-[#E2E5E8] p-4 space-y-4">
          <div>
            <div className="flex items-center justify-between text-[12px] mb-1.5">
              <span className="font-semibold">Days under 2h</span>
              <span className="font-mono font-bold text-[#1E5E4B] tabular-nums">4.4 / 5</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#ECEEF0] overflow-hidden">
              <div className="h-full w-[88%] rounded-full bg-[#1E5E4B]" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-[12px] mb-1.5">
              <span className="font-semibold">Days 2h – 4h</span>
              <span className="font-mono font-bold text-[#555D66] tabular-nums">3.4 / 5</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#ECEEF0] overflow-hidden">
              <div className="h-full w-[68%] rounded-full bg-[#66707A]" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between text-[12px] mb-1.5">
              <span className="font-semibold">Days over 4h</span>
              <span className="font-mono font-bold text-[#7C8590] tabular-nums">2.3 / 5</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#ECEEF0] overflow-hidden">
              <div className="h-full w-[46%] rounded-full bg-[#AEB6BF]" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E5E8] p-4">
          <p className="text-[11px] font-mono text-[#1E5E4B]">Key takeaway</p>
          <p className="text-[13px] font-medium text-[#111417] mt-1.5 leading-relaxed">
            You report feeling twice as clear-headed on mornings when social apps stay locked until 8:30 AM.
          </p>
        </div>
      </div>

      <div className="px-5 pb-2">
        <button type="button" className="w-full h-11 rounded-xl bg-[#111417] text-white text-[13px] font-semibold">
          Log today’s mood
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen40MonthlyReport() {
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417] overflow-hidden">
      <div className="relative h-40 shrink-0 overflow-hidden bg-[#1D241C]">
        <img
          src={ASSETS.meadowGolden}
          alt="Soft golden dawn meadow"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/20 to-[#111914]/88" />
        <div className="absolute top-0 inset-x-0">
          <StatusBar dark />
        </div>
        <div className="absolute bottom-3.5 left-5 right-5 text-white">
          <p className="text-[10.5px] font-mono text-[#9DD4C2]">Monthly digest</p>
          <h3 className="text-[22px] font-bold tracking-tight mt-0.5">September Recap</h3>
          <p className="text-[11px] text-white/80">Your calmest month since June</p>
        </div>
      </div>

      <div className="flex-1 px-5 pt-4 flex flex-col">
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { k: 'Deep focus', v: '68h 20m' },
            { k: 'Avg screen', v: '2h 11m' },
            { k: 'Blocks kept', v: '94%' },
            { k: 'Urges paused', v: '142' },
          ].map((stat) => (
            <div key={stat.k} className="p-3.5 rounded-2xl bg-[#F6F7F7]">
              <p className="text-[10px] text-[#66707A]">{stat.k}</p>
              <p className="text-[20px] font-bold font-mono tabular-nums mt-1">{stat.v}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-[#ECEEF0] space-y-2.5 text-[12px]">
          <p className="text-[11px] font-semibold text-[#555D66]">Notable wins</p>
          <div className="flex justify-between">
            <span>Screen-free Sundays</span>
            <span className="font-mono text-[#1E5E4B]">3 of 4</span>
          </div>
          <div className="flex justify-between">
            <span>Longest focus streak</span>
            <span className="font-mono text-[#111417]">14 days</span>
          </div>
        </div>

        <button
          type="button"
          className="mt-auto mb-3 w-full h-11 rounded-xl border border-[#111417] text-[#111417] text-[13px] font-semibold flex items-center justify-center gap-2"
        >
          <Download className="w-3.5 h-3.5" />
          Export PDF report
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}
