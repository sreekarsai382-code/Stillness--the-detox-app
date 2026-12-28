import React, { useState } from 'react';
import { Check, Leaf, UserPlus, Volume2, Users } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { StatusBar, HomeIndicator, MobileTabBar, MiniHeader, MobileToggle } from './ScreenShared';

export function Screen41FocusStreak() {
  const days = Array.from({ length: 28 }, (_, i) => i + 1);
  const done = new Set([1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 19, 20, 21, 22, 23, 24]);
  const grace = new Set([5, 17]);
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417] overflow-hidden">
      <div className="relative h-36 shrink-0 overflow-hidden bg-[#1D201E]">
        <img
          src={ASSETS.stoneGarden}
          alt="Calm raked zen stone garden"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/28 via-black/24 to-[#101614]/88" />
        <div className="absolute top-0 inset-x-0">
          <StatusBar dark />
        </div>
        <div className="absolute bottom-3.5 left-5 right-5 flex items-end justify-between text-white">
          <div>
            <p className="text-[10.5px] font-mono text-[#9DD4C2]">Built with grace</p>
            <h3 className="text-[20px] font-bold tracking-tight leading-tight">Focus streak</h3>
          </div>
          <div className="text-right">
            <p className="text-[26px] font-bold font-mono tabular-nums leading-none">12d</p>
            <p className="text-[10px] text-white/75 mt-0.5 tabular-nums">2 / 3 grace left</p>
          </div>
        </div>
      </div>

      <div className="px-5 pt-4">
        <div className="bg-white rounded-2xl border border-[#E2E5E8] p-4">
          <p className="text-[11.5px] font-semibold mb-3">October</p>
          <div className="grid grid-cols-7 gap-2">
            {days.map((d) => (
              <div
                key={d}
                className={`aspect-square rounded-lg flex items-center justify-center text-[10.5px] font-mono tabular-nums ${
                  done.has(d)
                    ? 'bg-[#1E5E4B] text-white'
                    : grace.has(d)
                    ? 'bg-[#E8F1ED] text-[#1E5E4B]'
                    : 'bg-[#F2F4F5] text-[#8A919C]'
                }`}
              >
                {d}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex-1" />
      <MobileTabBar active="profile" />
    </div>
  );
}

export function Screen42BotanicalShelf() {
  const specimens = [
    { name: 'Olive sprig', hrs: '4h', unlocked: true },
    { name: 'Japanese moss', hrs: '12h', unlocked: true },
    { name: 'Cedar bonsai', hrs: '28h', unlocked: true },
    { name: 'Silver fern', hrs: '50h', unlocked: false },
  ];
  const [selected, setSelected] = useState('Cedar bonsai');
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <MiniHeader title="Herbarium" subtitle="Quiet focus milestones" />
      <div className="px-5">
        <div className="rounded-2xl overflow-hidden border border-[#E5E8EC]">
          <img
            src={ASSETS.botanicalDesk}
            alt="Potted moss bonsai on concrete desk"
            referrerPolicy="no-referrer"
            className="w-full h-36 object-cover"
          />
          <div className="p-3.5 bg-[#FAFBFB]">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold">{selected}</span>
              <span className="text-[11px] font-mono text-[#1E5E4B]">Stage 3 / 4</span>
            </div>
            <div className="h-1.5 rounded-full bg-[#E5E8EC] mt-2 overflow-hidden">
              <div className="h-full w-3/4 bg-[#1E5E4B] rounded-full" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 mt-4">
          {specimens.map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => s.unlocked && setSelected(s.name)}
              className={`p-3 rounded-xl border text-left transition-colors ${
                selected === s.name
                  ? 'border-[#1E5E4B] bg-[#F2F7F5]'
                  : s.unlocked
                  ? 'border-[#E5E8EC] bg-white'
                  : 'border-[#ECEEF0] bg-[#F8F9FA] opacity-55'
              }`}
            >
              <Leaf className={`w-4 h-4 ${s.unlocked ? 'text-[#1E5E4B]' : 'text-[#8A919C]'}`} />
              <p className="text-[12px] font-semibold mt-2">{s.name}</p>
              <p className="text-[10px] font-mono text-[#66707A]">{s.hrs} focused</p>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1" />
      <MobileTabBar active="profile" />
    </div>
  );
}

export function Screen43Milestones() {
  const items = [
    { title: 'First quiet morning', meta: 'Oct 2 · 7 days straight', done: true },
    { title: 'Screen-free Sunday', meta: 'Oct 6 · Under 45m total', done: true },
    { title: '50 urges paused', meta: 'Oct 11 · Mindful delay', done: true },
    { title: '100 deep focus hours', meta: '68 / 100 hours logged', done: false },
    { title: '30-day detox rhythm', meta: '12 / 30 days', done: false },
  ];
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader title="Milestones" subtitle="3 unlocked · 2 in progress" />
      <div className="flex-1 px-5 space-y-2.5">
        {items.map((item) => (
          <div key={item.title} className="bg-white rounded-xl border border-[#E5E8EC] px-3.5 py-3 flex items-center gap-3">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                item.done ? 'bg-[#1E5E4B] text-white' : 'border border-[#CBD1D8] text-transparent'
              }`}
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <p className={`text-[12.5px] font-semibold ${item.done ? 'text-[#111417]' : 'text-[#555D66]'}`}>
                {item.title}
              </p>
              <p className="text-[10.5px] text-[#7C8590] font-mono">{item.meta}</p>
            </div>
          </div>
        ))}
      </div>
      <MobileTabBar active="profile" />
    </div>
  );
}

export function Screen44AccountabilityPartner() {
  const [approveUnlocks, setApproveUnlocks] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(false);
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <MiniHeader title="Partner" subtitle="Private human accountability" />
      <div className="flex-1 px-5 space-y-4">
        <div className="rounded-2xl bg-[#F2F7F5] border border-[#CFE0D8] p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#1E5E4B] text-white font-semibold text-[13px] flex items-center justify-center">
            MK
          </div>
          <div>
            <p className="text-[13px] font-semibold text-[#154336]">Maya Kulkarni</p>
            <p className="text-[11px] text-[#4C655B]">Active partner since Aug 18</p>
          </div>
        </div>

        <div className="space-y-3 border-t border-[#ECEEF0] pt-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[12.5px] font-semibold">Approve strict unlocks</p>
              <p className="text-[10.5px] text-[#66707A]">Sends a quiet request ping</p>
            </div>
            <MobileToggle checked={approveUnlocks} onChange={setApproveUnlocks} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[12.5px] font-semibold">Weekly summary note</p>
              <p className="text-[10.5px] text-[#66707A]">Total hours only, never app names</p>
            </div>
            <MobileToggle checked={weeklySummary} onChange={setWeeklySummary} />
          </div>
        </div>

        <button
          type="button"
          className="w-full h-11 rounded-xl border border-[#E2E5E8] text-[12.5px] font-semibold flex items-center justify-center gap-2 text-[#111417]"
        >
          <UserPlus className="w-4 h-4" />
          Invite another partner
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen45QuietCircle() {
  const [group, setGroup] = useState<'Friends' | 'Studio'>('Friends');
  const rows =
    group === 'Friends'
      ? [
          { name: 'You', delta: '-41%', hrs: '1h 58m avg' },
          { name: 'Elena R.', delta: '-36%', hrs: '2h 14m avg' },
          { name: 'David P.', delta: '-28%', hrs: '2h 40m avg' },
          { name: 'Hana K.', delta: '-19%', hrs: '3h 05m avg' },
        ]
      : [
          { name: 'Soren L.', delta: '-46%', hrs: '1h 40m avg' },
          { name: 'You', delta: '-41%', hrs: '1h 58m avg' },
          { name: 'Nadia O.', delta: '-33%', hrs: '2h 22m avg' },
        ];
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <MiniHeader title="Quiet circle" subtitle="Ranked by % reduced, not status" />
      <div className="px-5">
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#E9ECEE] rounded-xl mb-4">
          {(['Friends', 'Studio'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`py-1.5 rounded-lg text-[11.5px] font-semibold ${
                group === g ? 'bg-white text-[#111417] shadow-sm' : 'text-[#66707A]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E5E8] divide-y divide-[#ECEEF0]">
          {rows.map((r, i) => (
            <div key={r.name} className="px-3.5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-4 font-mono text-[11px] text-[#7C8590] tabular-nums">{i + 1}</span>
                <div>
                  <p className={`text-[12.5px] ${r.name === 'You' ? 'font-bold text-[#1E5E4B]' : 'font-semibold'}`}>
                    {r.name}
                  </p>
                  <p className="text-[10px] text-[#7C8590] font-mono tabular-nums">{r.hrs}</p>
                </div>
              </div>
              <span className="font-mono text-[12px] font-semibold text-[#1E5E4B] tabular-nums">{r.delta}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1" />
      <MobileTabBar active="profile" />
    </div>
  );
}

export function Screen46SharedStudyRoom() {
  const peers = ['YO', 'MK', 'ER', 'DP', 'HK', 'SL'];
  return (
    <div className="relative flex flex-col h-full w-full bg-[#0F1413] text-white overflow-hidden">
      <img
        src={ASSETS.rainWindow}
        alt="Rain on frosted glass window"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1113]/72 via-[#0A1113]/62 to-[#090F10]/94" />
      <div className="relative z-10 flex flex-col h-full">
        <StatusBar dark />
        <div className="flex-1 px-5 pt-3 flex flex-col">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-[#9DD4C2] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> 6 studying silently
            </span>
            <Volume2 className="w-4 h-4 text-white/75" />
          </div>
          <h3 className="text-[20px] font-bold tracking-tight mt-2">Morning library room</h3>

          <div className="py-7 text-center border-y border-white/15 my-5">
            <span className="font-mono text-[44px] font-medium tabular-nums">34:12</span>
            <p className="text-[11px] text-white/70 mt-1">Synchronized block · zero chat</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {peers.map((p, i) => (
              <div key={p} className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-[12px] font-semibold border backdrop-blur-sm ${
                    i === 0
                      ? 'bg-[#1E5E4B]/85 border-[#9DD4C2] text-white'
                      : 'bg-black/30 border-white/20 text-white/90'
                  }`}
                >
                  {p}
                </div>
                <span className="text-[9.5px] text-white/70">{i === 0 ? 'You' : 'Focused'}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="mt-auto mb-3 w-full h-11 rounded-xl bg-white/12 backdrop-blur-sm border border-white/20 text-white text-[13px] font-medium"
          >
            Leave room quietly
          </button>
        </div>
        <HomeIndicator dark />
      </div>
    </div>
  );
}
