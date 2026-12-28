import React, { useEffect, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Moon, Shield, Check, ArrowUpRight } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { StatusBar, HomeIndicator, MobileTabBar, ProgressRing, MobileToggle } from './ScreenShared';

export function Screen08HomeActive() {
  const [shieldOn, setShieldOn] = useState(true);
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <div className="flex-1 px-5 pt-2 flex flex-col">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] text-[#66707A]">Monday · Oct 14</p>
            <h3 className="text-[20px] font-bold tracking-tight">Calm morning</h3>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-[#66707A]">Streak</p>
            <p className="text-[13px] font-bold font-mono text-[#1E5E4B] tabular-nums">12d</p>
          </div>
        </div>

        <div className="mt-3 bg-white rounded-2xl border border-[#E2E5E8] p-4 flex items-center justify-between">
          <ProgressRing size={112} stroke={8} progress={0.44}>
            <span className="text-[21px] font-bold tabular-nums leading-none">1h 06m</span>
            <span className="text-[9.5px] text-[#66707A] mt-1">of 2h 30m</span>
          </ProgressRing>
          <div className="space-y-2.5 text-right">
            <div>
              <p className="text-[10px] text-[#7C8590]">Deep focus</p>
              <p className="text-[14px] font-bold tabular-nums text-[#111417]">2h 15m</p>
            </div>
            <div>
              <p className="text-[10px] text-[#7C8590]">Pickups</p>
              <p className="text-[14px] font-bold tabular-nums text-[#111417]">19 today</p>
            </div>
            <div>
              <p className="text-[10px] text-[#7C8590]">Saved</p>
              <p className="text-[14px] font-bold tabular-nums text-[#1E5E4B]">+1h 42m</p>
            </div>
          </div>
        </div>

        <div className="mt-3 bg-white rounded-2xl border border-[#E2E5E8] p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E8F1ED] text-[#1E5E4B] flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[12.5px] font-semibold">Core Shield</p>
              <p className="text-[10.5px] text-[#66707A]">{shieldOn ? '11 apps paused until 12:30' : 'Paused right now'}</p>
            </div>
          </div>
          <MobileToggle checked={shieldOn} onChange={setShieldOn} />
        </div>

        <button
          type="button"
          className="mt-3 w-full h-11 rounded-xl bg-[#111417] text-white text-[13px] font-semibold flex items-center justify-center gap-2"
        >
          <Play className="w-3.5 h-3.5 fill-white" />
          Start 45m focus block
        </button>

        <div className="mt-4 pt-3 border-t border-[#E2E5E8]">
          <p className="text-[10.5px] font-medium text-[#66707A] mb-2">Up next</p>
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-medium">Digital sunset</span>
            <span className="font-mono text-[11px] text-[#66707A] tabular-nums">10:00 PM</span>
          </div>
        </div>
      </div>
      <MobileTabBar active="home" />
    </div>
  );
}

export function Screen09HomeEvening() {
  const [sleepLock, setSleepLock] = useState(true);
  return (
    <div className="flex flex-col h-full w-full bg-[#0E1312] text-white">
      <div className="relative h-44 shrink-0 overflow-hidden">
        <img
          src={ASSETS.eveningDusk}
          alt="Calm ocean dusk twilight"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#0E1312]" />
        <div className="absolute top-0 inset-x-0">
          <StatusBar dark />
        </div>
        <div className="absolute bottom-3 left-5 right-5">
          <p className="text-[11px] text-white/70">9:42 PM · Wind-down window</p>
          <h3 className="text-[21px] font-bold tracking-tight mt-0.5">Quiet evening</h3>
        </div>
      </div>

      <div className="flex-1 px-5 pt-2 flex flex-col gap-3">
        <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-white/60">Digital sunset begins in</span>
            <Moon className="w-3.5 h-3.5 text-[#89C2AE]" />
          </div>
          <p className="text-[32px] font-bold font-mono tabular-nums tracking-tight mt-1">18:00</p>
          <p className="text-[11px] text-white/55 mt-1">
            Total screen time today: 2h 14m (-16m vs goal)
          </p>
        </div>

        <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5 flex items-center justify-between">
          <div>
            <p className="text-[12.5px] font-semibold">Lock social early</p>
            <p className="text-[10.5px] text-white/55">Allow calls, alarms & reader</p>
          </div>
          <MobileToggle checked={sleepLock} onChange={setSleepLock} dark />
        </div>

        <div className="mt-auto pb-2 text-[11px] text-white/55 flex items-center justify-between border-t border-white/10 pt-3">
          <span>Grayscale shortcut</span>
          <span className="text-[#89C2AE] font-medium">Armed at 10 PM</span>
        </div>
      </div>
      <MobileTabBar active="home" dark />
    </div>
  );
}

export function Screen10FocusLauncher() {
  const [duration, setDuration] = useState(45);
  const [sound, setSound] = useState('Pine rain');
  const sounds = ['Silence', 'Pine rain', 'Brown noise'];
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <div className="flex-1 px-5 pt-2 flex flex-col">
        <div className="flex items-center justify-between">
          <h3 className="text-[20px] font-bold tracking-tight">New session</h3>
          <span className="text-[11.5px] text-[#66707A]">Cancel</span>
        </div>

        <div className="mt-5">
          <p className="text-[11px] text-[#66707A] mb-2">Session label</p>
          <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F5F6] text-[13px] font-medium">
            Draft quarterly roadmap
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[11px] text-[#66707A] mb-2">Duration</p>
          <div className="grid grid-cols-4 gap-2">
            {[25, 45, 60, 90].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setDuration(m)}
                className={`py-2.5 rounded-xl text-[12px] font-semibold font-mono tabular-nums border transition-colors ${
                  duration === m
                    ? 'bg-[#1E5E4B] border-[#1E5E4B] text-white'
                    : 'bg-white border-[#E2E5E8] text-[#2A3038]'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 border-t border-[#ECEEF0] pt-4 space-y-3">
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="text-[#555D66]">Block profile</span>
            <span className="font-semibold text-[#111417]">Deep Work · 14 apps</span>
          </div>
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="text-[#555D66]">Strictness</span>
            <span className="font-semibold text-[#1E5E4B]">Timed pause</span>
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[11px] text-[#66707A] mb-2">Soundscape</p>
          <div className="space-y-1.5">
            {sounds.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSound(s)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-[12px] font-medium ${
                  sound === s ? 'bg-[#E8F1ED] border-[#1E5E4B] text-[#154336]' : 'border-[#E5E8EC] text-[#555D66]'
                }`}
              >
                <span>{s}</span>
                {sound === s && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-5 pb-2 pt-3">
        <button type="button" className="w-full h-11 rounded-xl bg-[#111417] text-white text-[13px] font-semibold">
          Start {duration} min focus
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen11FocusTimerLight() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(42 * 60 + 18);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [running]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  return (
    <div className="flex flex-col h-full w-full bg-[#F7F8F7] text-[#111417]">
      <StatusBar />
      <div className="px-5 pt-4 text-center">
        <p className="text-[11px] font-mono text-[#1E5E4B]">Deep Work · 14 shielded</p>
        <h3 className="text-[16px] font-semibold mt-1">Draft quarterly roadmap</h3>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <ProgressRing size={208} stroke={6} progress={seconds / (45 * 60)}>
          <span className="font-mono text-[42px] font-semibold tracking-tight tabular-nums leading-none">
            {mins}:{secs}
          </span>
          <span className="text-[11px] text-[#66707A] mt-2">
            {running ? 'Running quietly' : 'Ends at 10:26 AM'}
          </span>
        </ProgressRing>
      </div>

      <div className="px-5 pb-4 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="w-14 h-14 rounded-full bg-[#111417] text-white flex items-center justify-center shadow-sm"
          aria-label={running ? 'Pause timer' : 'Resume timer'}
        >
          {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5 fill-white" />}
        </button>
        <p className="text-[11px] text-[#7C8590]">Hold to end session early</p>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen12FocusTimerDark() {
  const [muted, setMuted] = useState(false);
  return (
    <div className="relative flex flex-col h-full w-full bg-[#0A0F0E] text-white overflow-hidden">
      <img
        src={ASSETS.darkForest}
        alt="Twilight misty pine canopy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F0E]/60 via-[#0A0F0E]/45 to-[#0A0F0E]/92" />
      <div className="relative z-10 flex flex-col h-full">
        <StatusBar dark />
        <div className="px-5 pt-4 flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#89C2AE]">OLED Focus</span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
            aria-label="Toggle sound"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <ProgressRing size={200} stroke={4} progress={0.68} dark>
            <span className="font-mono text-[44px] font-medium tracking-tight tabular-nums leading-none">
              28:40
            </span>
            <span className="text-[11px] text-white/60 mt-2">Reading chapter 4</span>
          </ProgressRing>
        </div>

        <div className="px-6 pb-4 text-center space-y-3">
          <p className="text-[11px] text-white/60">11 apps locked · Pine rain playing</p>
          <button
            type="button"
            className="w-full h-11 rounded-xl bg-white/12 border border-white/18 text-white text-[13px] font-medium"
          >
            Pause session
          </button>
        </div>
        <HomeIndicator dark />
      </div>
    </div>
  );
}

export function Screen13PauseConfirm() {
  const [reason, setReason] = useState('Urgent message');
  const reasons = ['Urgent message', 'Quick 5m stretch', 'Finished early'];
  return (
    <div className="relative flex flex-col h-full w-full bg-[#DCE0DE] text-[#111417]">
      <StatusBar />
      <div className="flex-1 flex flex-col items-center justify-center opacity-35 pb-28">
        <span className="font-mono text-[40px] font-bold tabular-nums">19:14</span>
        <span className="text-[11px]">remaining</span>
      </div>

      <div className="absolute inset-x-0 bottom-0 rounded-t-[28px] bg-white px-5 pt-3 pb-2 shadow-2xl">
        <div className="w-9 h-1 rounded-full bg-[#D1D5DB] mx-auto mb-4" />
        <h3 className="text-[19px] font-bold tracking-tight">Break your focus early?</h3>
        <p className="text-[12px] text-[#66707A] mt-1 leading-relaxed">
          You still have <span className="font-mono font-semibold text-[#111417] tabular-nums">19m 14s</span> left in Deep Work.
        </p>

        <div className="mt-4 space-y-1.5">
          {reasons.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setReason(r)}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-[12px] font-medium ${
                reason === r ? 'border-[#1E5E4B] bg-[#F2F7F5] text-[#154336]' : 'border-[#E5E8EC] text-[#555D66]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-2">
          <button type="button" className="w-full h-11 rounded-xl bg-[#1E5E4B] text-white text-[13px] font-semibold">
            Stay focused
          </button>
          <button type="button" className="w-full py-2 text-[12px] font-medium text-[#66707A]">
            Take a 5-minute pause
          </button>
        </div>
        <HomeIndicator />
      </div>
    </div>
  );
}

export function Screen14SessionComplete() {
  const [mood, setMood] = useState('Clear');
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417] overflow-hidden">
      <div className="relative h-44 shrink-0 overflow-hidden bg-[#1D241C]">
        <img
          src={ASSETS.meadowGolden}
          alt="Soft golden dawn meadow"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/18 to-[#121A15]/88" />
        <div className="absolute top-0 inset-x-0">
          <StatusBar dark />
        </div>
        <div className="absolute bottom-3.5 left-5 right-5 text-white">
          <div className="w-8 h-8 rounded-full bg-white/90 text-[#1E5E4B] flex items-center justify-center mb-2">
            <Check className="w-4 h-4 stroke-[2.5]" />
          </div>
          <p className="text-[10.5px] font-mono text-[#9DD4C2]">Session complete</p>
          <h3 className="text-[21px] font-bold tracking-tight leading-tight">
            45 quiet minutes banked.
          </h3>
        </div>
      </div>

      <div className="flex-1 px-5 pt-4 flex flex-col">
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#F6F7F7] p-3.5">
            <p className="text-[10px] text-[#66707A]">Distractions blocked</p>
            <p className="text-[22px] font-bold font-mono tabular-nums mt-1">7</p>
          </div>
          <div className="rounded-xl bg-[#F6F7F7] p-3.5">
            <p className="text-[10px] text-[#66707A]">Daily total</p>
            <p className="text-[22px] font-bold font-mono tabular-nums mt-1">3h 00m</p>
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[12px] font-semibold">How does your mind feel?</p>
          <div className="grid grid-cols-3 gap-2 mt-2.5">
            {['Restless', 'Steady', 'Clear'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMood(item)}
                className={`py-2.5 rounded-xl text-[12px] font-medium border transition-colors ${
                  mood === item
                    ? 'bg-[#1E5E4B] border-[#1E5E4B] text-white'
                    : 'bg-white border-[#E2E5E8] text-[#555D66]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-[#E5E8EC] p-3 flex items-center justify-between">
          <span className="text-[11.5px] text-[#555D66]">Add short reflection note</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#7C8590]" />
        </div>
      </div>

      <div className="px-5 pb-2">
        <button type="button" className="w-full h-11 rounded-xl bg-[#111417] text-white text-[13px] font-semibold">
          Done
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}
