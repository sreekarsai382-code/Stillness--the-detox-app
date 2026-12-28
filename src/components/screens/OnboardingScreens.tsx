import React, { useState } from 'react';
import { Check, ChevronRight, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { StatusBar, HomeIndicator } from './ScreenShared';

export function Screen01Splash() {
  return (
    <div className="relative flex flex-col h-full w-full bg-[#DCE2DF] text-white overflow-hidden">
      <img
        src={ASSETS.splashMist}
        alt="Calm morning linen desk interior"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/15 to-[#0E1815]/85" />
      <StatusBar dark />
      <div className="relative z-10 flex-1 flex flex-col justify-between px-6 pt-8 pb-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.16em] text-white/80">Stillness</p>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-[28px] font-bold leading-[1.1] tracking-tight text-white">
              Take back your quiet hours.
            </h3>
            <p className="text-[13px] leading-relaxed text-white/80">
              A calm app shield and focus rhythm designed to end automatic scrolling.
            </p>
          </div>
          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold flex items-center justify-center gap-2"
            >
              Begin reset
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              className="w-full py-2 text-[12px] text-white/80 font-medium"
            >
              Already have a plan? Sign in
            </button>
          </div>
        </div>
      </div>
      <div className="relative z-10">
        <HomeIndicator dark />
      </div>
    </div>
  );
}

export function Screen02GoalSlider() {
  const [hours, setHours] = useState(2.5);
  const saved = Math.max(0, 5.2 - hours).toFixed(1);
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <div className="px-5 pt-2">
        <div className="flex gap-1.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full ${s <= 2 ? 'bg-[#1E5E4B]' : 'bg-[#E5E8EC]'}`} />
          ))}
        </div>
        <p className="text-[11px] text-[#66707A] mt-3">Step 2 of 5</p>
        <h3 className="text-[22px] font-bold tracking-tight leading-tight mt-1">
          What is your daily screen goal?
        </h3>
        <p className="text-[12px] text-[#66707A] mt-1.5 leading-relaxed">
          Most people start by cutting 40% of leisure scrolling.
        </p>
      </div>

      <div className="flex-1 flex flex-col justify-center px-5">
        <div className="text-center py-6 border-y border-[#ECEEF0]">
          <div className="text-[48px] font-bold tracking-tight tabular-nums text-[#1E5E4B] leading-none">
            {hours.toFixed(1)}h
          </div>
          <p className="text-[12px] text-[#555D66] mt-2 tabular-nums">
            Reclaims about <span className="font-semibold text-[#111417]">{saved} hrs</span> every day
          </p>
        </div>

        <div className="mt-7 space-y-3">
          <input
            type="range"
            min={1}
            max={6}
            step={0.5}
            value={hours}
            onChange={(e) => setHours(parseFloat(e.target.value))}
            className="w-full accent-[#1E5E4B] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-mono text-[#7C8590] tabular-nums">
            <span>1.0h</span>
            <span>2.5h</span>
            <span>4.0h</span>
            <span>6.0h</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-6">
          {[1.5, 2.5, 3.5].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setHours(preset)}
              className={`py-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                hours === preset
                  ? 'bg-[#E8F1ED] border-[#1E5E4B] text-[#154336]'
                  : 'bg-[#F7F8F9] border-[#E2E5E8] text-[#555D66]'
              }`}
            >
              {preset} hrs
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 pb-2">
        <button type="button" className="w-full h-11 rounded-xl bg-[#111417] text-white text-[13px] font-semibold">
          Continue
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen03DistractionPicker() {
  const options = [
    { id: 'short', label: 'Short-form video', meta: 'Reels, TikTok, Shorts' },
    { id: 'social', label: 'Social feeds', meta: 'Instagram, X, Reddit' },
    { id: 'news', label: 'Breaking news loops', meta: 'Headlines & threads' },
    { id: 'chat', label: 'Group chat drift', meta: 'Non-urgent messaging' },
    { id: 'shop', label: 'Late-night shopping', meta: 'Marketplaces & deals' },
    { id: 'games', label: 'Casual mobile games', meta: 'Puzzle & idle loops' },
  ];
  const [selected, setSelected] = useState<string[]>(['short', 'social', 'news']);
  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <div className="px-5 pt-2">
        <div className="flex gap-1.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className={`h-1 flex-1 rounded-full ${s <= 3 ? 'bg-[#1E5E4B]' : 'bg-[#E5E8EC]'}`} />
          ))}
        </div>
        <h3 className="text-[21px] font-bold tracking-tight leading-tight mt-4">
          What pulls your focus most?
        </h3>
        <p className="text-[12px] text-[#66707A] mt-1">
          Selected {selected.length} · Used to build your starter shield
        </p>
      </div>

      <div className="flex-1 px-5 mt-4 space-y-2 overflow-hidden">
        {options.map((opt) => {
          const active = selected.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggle(opt.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                active
                  ? 'border-[#1E5E4B] bg-[#F2F7F5]'
                  : 'border-[#E5E8EC] bg-white'
              }`}
            >
              <div>
                <p className="text-[13px] font-semibold text-[#111417] leading-snug">{opt.label}</p>
                <p className="text-[10.5px] text-[#66707A]">{opt.meta}</p>
              </div>
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                  active ? 'bg-[#1E5E4B] border-[#1E5E4B] text-white' : 'border-[#CBD1D8]'
                }`}
              >
                {active && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>

      <div className="px-5 pt-3 pb-2">
        <button type="button" className="w-full h-11 rounded-xl bg-[#111417] text-white text-[13px] font-semibold">
          Continue ({selected.length})
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen04BaselineQuiz() {
  const choices = [
    { id: 'morning', title: 'Right after waking up', sub: '6:30 – 8:30 AM · First hour drift' },
    { id: 'work', title: 'During focused work', sub: '10:00 AM – 4:00 PM · Task switching' },
    { id: 'evening', title: 'Evening sofa unwind', sub: '7:00 – 9:30 PM · Passive autoplay' },
    { id: 'bed', title: 'In bed before sleep', sub: '10:30 PM – 12:30 AM · Late scrolling' },
  ];
  const [choice, setChoice] = useState('bed');

  return (
    <div className="flex flex-col h-full w-full bg-[#F8F9FA] text-[#111417]">
      <StatusBar />
      <div className="px-5 pt-2 flex items-center justify-between">
        <span className="text-[11px] font-mono text-[#66707A]">04 / 05</span>
        <span className="text-[11px] font-medium text-[#66707A]">Skip</span>
      </div>
      <div className="px-5 pt-5">
        <h3 className="text-[22px] font-bold tracking-tight leading-tight">
          When is scrolling hardest to stop?
        </h3>
        <p className="text-[12px] text-[#66707A] mt-1.5 leading-relaxed">
          We will suggest an automated schedule around your toughest window.
        </p>
      </div>

      <div className="flex-1 px-5 mt-6 space-y-2.5">
        {choices.map((item) => {
          const active = choice === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setChoice(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border text-left transition-colors ${
                active ? 'bg-white border-[#1E5E4B]' : 'bg-white/70 border-[#E2E5E8]'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  active ? 'border-[#1E5E4B]' : 'border-[#BDC4CC]'
                }`}
              >
                {active && <div className="w-2 h-2 rounded-full bg-[#1E5E4B]" />}
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#111417]">{item.title}</p>
                <p className="text-[10.5px] text-[#66707A] mt-0.5 tabular-nums">{item.sub}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="px-5 pb-2">
        <button type="button" className="w-full h-11 rounded-xl bg-[#1E5E4B] text-white text-[13px] font-semibold">
          See projection
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen05LifetimeProjection() {
  const dots = Array.from({ length: 80 }, (_, i) => i);
  return (
    <div className="relative flex flex-col h-full w-full bg-[#0E1312] text-white overflow-hidden">
      <img
        src={ASSETS.calmLake}
        alt="Still misty alpine lake"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1315]/78 via-[#0A1315]/72 to-[#091011]/94" />
      <div className="relative z-10 flex flex-col h-full">
        <StatusBar dark />
        <div className="px-5 pt-4 flex-1 flex flex-col justify-between pb-3">
          <div>
            <p className="text-[11px] font-mono text-[#9DD4C2]">At 5.2 hrs per day</p>
            <h3 className="text-[24px] font-bold tracking-tight leading-tight mt-2">
              13 years looking at a screen.
            </h3>
            <p className="text-[12px] text-white/75 mt-2 leading-relaxed">
              Each dot represents one year of waking life. Green dots show the years Stillness helps reclaim.
            </p>

            <div className="grid grid-cols-10 gap-1.5 mt-6 p-4 rounded-2xl bg-black/35 backdrop-blur-sm border border-white/15">
              {dots.map((i) => {
                let cls = 'bg-white/20';
                if (i >= 54 && i < 67) cls = 'bg-[#89C2AE]';
                else if (i >= 67) cls = 'bg-white/60';
                return <div key={i} className={`w-full aspect-square rounded-full ${cls}`} />;
              })}
            </div>

            <div className="mt-5 space-y-2.5 border-t border-white/15 pt-4">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-white/75">Current trajectory</span>
                <span className="font-mono tabular-nums text-white">13.4 yrs</span>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#9DD4C2]">With 2h daily goal</span>
                <span className="font-mono tabular-nums text-[#9DD4C2]">5.1 yrs</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold"
          >
            Reclaim 8.3 years
          </button>
        </div>
        <HomeIndicator dark />
      </div>
    </div>
  );
}

export function Screen06PermissionGrant() {
  const [granted, setGranted] = useState(false);
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <div className="flex-1 px-5 pt-6 flex flex-col">
        <div className="w-12 h-12 rounded-2xl bg-[#E8F1ED] text-[#1E5E4B] flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h3 className="text-[22px] font-bold tracking-tight leading-tight mt-4">
          Connect Screen Time privately.
        </h3>
        <p className="text-[12px] text-[#555D66] mt-2 leading-relaxed">
          Stillness uses Apple’s native Screen Time API so blocking happens directly on your device.
        </p>

        <div className="mt-6 space-y-3 border-t border-[#ECEEF0] pt-5">
          {[
            'Your app names never leave this phone',
            'Zero cloud analytics or third-party tracking',
            'You can revoke access anytime in Settings',
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5">
              <div className="w-4 h-4 rounded-full bg-[#E8F1ED] text-[#1E5E4B] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
              <span className="text-[12px] text-[#2A3038] leading-snug">{item}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl bg-[#F4F5F6] border border-[#E2E5E8] p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#111417]">On-device shield</span>
            <Lock className="w-3.5 h-3.5 text-[#1E5E4B]" />
          </div>
          <p className="text-[10.5px] text-[#66707A] mt-1">
            {granted ? 'Authorization granted · Ready to build shields' : 'Pending OS prompt confirmation'}
          </p>
        </div>
      </div>

      <div className="px-5 pb-2 space-y-2">
        <button
          type="button"
          onClick={() => setGranted(true)}
          className={`w-full h-11 rounded-xl text-[13px] font-semibold transition-colors ${
            granted ? 'bg-[#1E5E4B] text-white' : 'bg-[#111417] text-white'
          }`}
        >
          {granted ? 'Access Connected' : 'Allow Screen Time'}
        </button>
        <p className="text-center text-[10.5px] text-[#7C8590]">Required to shield distracting apps</p>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen07DetoxPlan() {
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <div className="flex-1 px-5 pt-4 flex flex-col">
        <p className="text-[11px] font-mono text-[#1E5E4B]">Ready for Monday</p>
        <h3 className="text-[22px] font-bold tracking-tight leading-tight mt-1">
          Your starter detox plan
        </h3>

        <div className="mt-4 bg-white rounded-2xl border border-[#E2E5E8] p-4 space-y-3">
          <div className="flex items-end justify-between border-b border-[#ECEEF0] pb-3">
            <div>
              <p className="text-[10.5px] text-[#66707A]">Daily target</p>
              <p className="text-[26px] font-bold tabular-nums tracking-tight text-[#111417]">2h 30m</p>
            </div>
            <div className="text-right">
              <p className="text-[10.5px] text-[#66707A]">Est. weekly gain</p>
              <p className="text-[15px] font-semibold tabular-nums text-[#1E5E4B]">+18.5 hrs</p>
            </div>
          </div>

          <div className="space-y-2.5 text-[12px]">
            {[
              { label: 'Morning quiet', val: '06:30 – 08:00' },
              { label: 'Deep work block', val: '09:30 – 12:30' },
              { label: 'Digital sunset', val: '22:00 – 06:30' },
              { label: 'Apps shielded', val: '11 apps · 3 groups' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between">
                <span className="text-[#555D66]">{row.label}</span>
                <span className="font-mono text-[11px] text-[#111417] tabular-nums">{row.val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 rounded-2xl overflow-hidden border border-[#E2E5E8] bg-white">
          <img
            src={ASSETS.botanicalDesk}
            alt="Minimal desk notebook and moss plant"
            referrerPolicy="no-referrer"
            className="w-full h-24 object-cover"
          />
          <div className="p-3 flex items-center justify-between">
            <span className="text-[11.5px] font-medium text-[#111417]">Adjust anytime in Rules</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#7C8590]" />
          </div>
        </div>
      </div>

      <div className="px-5 pb-2 pt-3">
        <button type="button" className="w-full h-11 rounded-xl bg-[#1E5E4B] text-white text-[13px] font-semibold">
          Activate plan
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}
