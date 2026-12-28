import React, { useEffect, useState } from 'react';
import { Wind, Sun, Eye, BookOpen, Coffee, Footprints, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { AmbientSound } from '../../types/detox';
import { useBreathing478 } from '../../hooks/useBreathing478';
import { calmAudio } from '../../utils/audio';
import { StatusBar, HomeIndicator } from './ScreenShared';

export function Screen22OpeningDelay() {
  return (
    <div className="relative flex flex-col h-full w-full bg-[#121A18] text-white overflow-hidden">
      <img
        src={ASSETS.calmLake}
        alt="Still misty alpine lake"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1315]/62 via-[#0A1315]/52 to-[#091011]/90" />
      <div className="relative z-10 flex flex-col h-full">
        <StatusBar dark />
        <div className="flex-1 px-6 flex flex-col items-center justify-center text-center">
          <p className="text-[11px] font-mono text-[#9DD4C2]">Pause before opening</p>
          <div className="relative w-36 h-36 flex items-center justify-center my-8">
            <svg width="136" height="136" className="-rotate-90 absolute">
              <circle cx="68" cy="68" r="56" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="4" />
              <circle
                cx="68"
                cy="68"
                r="56"
                fill="none"
                stroke="#89C2AE"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 56}
                strokeDashoffset={2 * Math.PI * 56 * 0.35}
              />
            </svg>
            <div className="relative w-24 h-24 rounded-full bg-black/35 backdrop-blur-sm border border-[#9DD4C2]/35 flex items-center justify-center">
              <span className="font-mono text-[28px] font-medium tabular-nums">6s</span>
            </div>
          </div>
          <h3 className="text-[20px] font-bold tracking-tight">Take one deep breath</h3>
          <p className="text-[12px] text-white/75 mt-1.5">
            Opened TikTok 5 times today · last visit 18m ago
          </p>
        </div>
        <div className="px-6 pb-3 space-y-2">
          <button type="button" className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold">
            I don’t need this app
          </button>
          <button type="button" className="w-full py-2 text-[11.5px] text-white/70">
            Continue to TikTok
          </button>
        </div>
        <HomeIndicator dark />
      </div>
    </div>
  );
}

export function Screen23Breathing478() {
  const breath = useBreathing478({ initialCycles: 4, initialTempo: 'standard', skipPrepare: true });
  const [ambient, setAmbient] = useState<AmbientSound>('silence');
  const r = 68;
  const circ = 2 * Math.PI * r;

  useEffect(() => {
    if (ambient === 'silence') {
      if (calmAudio.getCurrent() !== 'silence') {
        calmAudio.stop(450);
      }
      return;
    }

    if (breath.isPaused || breath.isComplete) {
      if (calmAudio.getCurrent() !== 'silence') {
        calmAudio.stop(breath.isComplete ? 700 : 450);
      }
      return;
    }

    if (breath.isRunning) {
      if (calmAudio.getCurrent() !== ambient) {
        calmAudio.play(ambient);
      }
      calmAudio.setBreathSync({
        synced: true,
        phase: breath.phase,
        fill: breath.breathFill,
      });
    } else if (calmAudio.getCurrent() === ambient) {
      calmAudio.setBreathSync({
        synced: true,
        phase: 'idle',
        fill: 0,
      });
    }
  }, [ambient, breath.isRunning, breath.isPaused, breath.isComplete, breath.phase, breath.breathFill]);

  useEffect(() => {
    return () => {
      calmAudio.setBreathSync({ synced: false, phase: 'idle', fill: 0 });
      calmAudio.stop(450);
    };
  }, []);

  const selectAmbient = (sound: AmbientSound) => {
    setAmbient(sound);
    if (sound === 'silence') {
      calmAudio.stop(450);
      return;
    }
    if (!breath.isPaused && !breath.isComplete) {
      calmAudio.play(sound);
      calmAudio.setBreathSync({
        synced: true,
        phase: breath.phase,
        fill: breath.breathFill,
      });
    }
  };

  return (
    <div className="relative flex flex-col h-full w-full bg-[#0F1B17] text-white overflow-hidden">
      <img
        src={ASSETS.bambooMist}
        alt="Soft misty bamboo grove"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1612]/62 via-[#0A1612]/54 to-[#08120E]/90" />
      <div className="relative z-10 flex flex-col h-full">
        <StatusBar dark />
        <div className="px-5 pt-3 flex items-center justify-between text-[11px] text-white/80">
          <span className="flex items-center gap-1 font-medium">
            <Wind className="w-3.5 h-3.5 text-[#9DD4C2]" /> Breathing Ritual
          </span>
          <span className="font-mono tabular-nums">
            {breath.isComplete ? `${breath.cycleLimit} / ${breath.cycleLimit}` : `Cycle ${breath.cycleIndex} / ${breath.cycleLimit}`}
          </span>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-5 text-center">
          <button
            type="button"
            onClick={breath.toggle}
            className="relative w-44 h-44 rounded-full flex items-center justify-center"
            aria-label={breath.isRunning ? 'Pause breathing ritual' : 'Start breathing ritual'}
          >
            <svg width="160" height="160" viewBox="0 0 160 160" className="absolute -rotate-90 pointer-events-none">
              <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="3" />
              <circle
                cx={80 + r * Math.cos((2 * Math.PI * 4) / 19)}
                cy={80 + r * Math.sin((2 * Math.PI * 4) / 19)}
                r="2"
                fill="rgba(255,255,255,0.45)"
              />
              <circle
                cx={80 + r * Math.cos((2 * Math.PI * 11) / 19)}
                cy={80 + r * Math.sin((2 * Math.PI * 11) / 19)}
                r="2"
                fill="rgba(255,255,255,0.45)"
              />
              <circle
                cx="80"
                cy="80"
                r={r}
                fill="none"
                stroke="#89C2AE"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - breath.cycleProgress)}
              />
            </svg>
            <div
              className="absolute w-28 h-28 rounded-full bg-[#89C2AE]/25 border border-[#9DD4C2]/30 will-change-transform"
              style={{ transform: `scale(${(breath.circleScale * 1.16).toFixed(4)})` }}
            />
            <div
              className="relative w-28 h-28 rounded-full bg-[#1E5E4B]/90 border border-[#9DD4C2]/55 text-white flex flex-col items-center justify-center will-change-transform"
              style={{ transform: `scale(${breath.circleScale.toFixed(4)})` }}
            >
              <span className="text-[15px] font-semibold">{breath.phaseLabel}</span>
              <span className="text-[20px] font-mono text-[#D6F0E6] mt-0.5 tabular-nums leading-none">
                {breath.phase === 'idle'
                  ? '4·7·8'
                  : breath.phase === 'complete'
                  ? '—'
                  : breath.displayCount}
              </span>
            </div>
          </button>
          <p className="text-[11.5px] text-white/80 mt-3 max-w-[220px] leading-relaxed h-[2.5rem]">
            {breath.isComplete
              ? 'Session complete. Rest and breathe normally.'
              : breath.isPaused && ambient !== 'silence'
              ? 'Sound paused gently with pacer'
              : ambient === 'delta'
              ? 'Synced 2.5 Hz delta · headphones best'
              : breath.isRunning
              ? breath.phaseCue
              : 'Tap circle to begin continuous 4-cycle flow'}
          </p>
        </div>

        <div className="px-5 pb-2 space-y-2 text-center">
          <div
            className="grid grid-cols-4 gap-1 rounded-xl bg-black/30 border border-white/15 p-1"
            role="group"
            aria-label="Mobile breathing ambient sound"
          >
            {([
              { id: 'silence' as const, label: 'Off' },
              { id: 'rain' as const, label: 'Rain' },
              { id: 'forest' as const, label: 'Wind' },
              { id: 'delta' as const, label: 'Delta' },
            ]).map((opt) => {
              const active = ambient === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectAmbient(opt.id)}
                  className={`h-8 rounded-lg text-[10.5px] font-medium inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${
                    active
                      ? opt.id === 'silence'
                        ? 'bg-white/20 text-white'
                        : 'bg-[#89C2AE] text-[#0B1411] font-semibold'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {opt.id === 'silence' ? (
                    <VolumeX className="w-3 h-3" />
                  ) : (
                    active && <Volume2 className="w-3 h-3" />
                  )}
                  {opt.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => (breath.isComplete ? breath.reset() : breath.toggle())}
            className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold cursor-pointer"
          >
            {breath.isComplete ? 'Return calmly' : breath.isRunning ? 'Pause pacer' : 'Start ritual'}
          </button>
        </div>
        <HomeIndicator dark />
      </div>
    </div>
  );
}

export function Screen24IntentionCheck() {
  const intents = ['Reply to someone', 'Look up a fact', 'Check work update', 'Bored / habit'];
  const [selected, setSelected] = useState('Reply to someone');
  const [mins, setMins] = useState(5);

  return (
    <div className="relative flex flex-col h-full w-full bg-[#121715] text-white overflow-hidden">
      <img
        src={ASSETS.stoneGarden}
        alt="Calm raked zen stone garden"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-50"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0E1311]/72 via-[#0E1311]/68 to-[#0B0F0D]/92" />
      <div className="relative z-10 flex flex-col h-full">
        <StatusBar dark />
        <div className="flex-1 px-5 pt-5 flex flex-col">
          <p className="text-[11px] font-mono text-[#9DD4C2]">Intention check</p>
          <h3 className="text-[22px] font-bold tracking-tight leading-tight mt-1.5">
            Why are you opening X right now?
          </h3>

          <div className="mt-5 space-y-2">
            {intents.map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelected(i)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-[12.5px] font-medium ${
                  selected === i
                    ? 'border-[#89C2AE] bg-[#1E5E4B]/70 text-white'
                    : 'border-white/20 bg-black/25 text-white/80'
                }`}
              >
                {i}
              </button>
            ))}
          </div>

          <div className="mt-5">
            <p className="text-[11px] text-white/70 mb-2">Close automatically after</p>
            <div className="grid grid-cols-3 gap-2">
              {[2, 5, 10].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMins(m)}
                  className={`py-2 rounded-lg text-[12px] font-mono font-semibold border ${
                    mins === m
                      ? 'bg-white border-white text-[#111417]'
                      : 'bg-black/25 border-white/20 text-white/80'
                  }`}
                >
                  {m} min
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="px-5 pb-2 space-y-2">
          <button type="button" className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold">
            Open for {mins} min
          </button>
          <button type="button" className="w-full py-1.5 text-[11.5px] text-white/70">
            Never mind, stay focused
          </button>
        </div>
        <HomeIndicator dark />
      </div>
    </div>
  );
}

export function Screen25UrgeSurfing() {
  return (
    <div className="relative flex flex-col h-full w-full bg-[#0F1517] text-white overflow-hidden">
      <img
        src={ASSETS.rainWindow}
        alt="Soft rain droplets on quiet window"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-65"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A1115]/68 via-[#0A1115]/58 to-[#080E11]/92" />
      <div className="relative z-10 flex flex-col h-full">
        <StatusBar dark />
        <div className="flex-1 px-5 pt-6 flex flex-col justify-between pb-3">
          <div>
            <p className="text-[11px] font-mono text-[#9DD4C2]">Urge surfing</p>
            <h3 className="text-[22px] font-bold tracking-tight leading-tight mt-1.5">
              Cravings crest and pass in 90 seconds.
            </h3>
          </div>

          <div className="my-4">
            <svg viewBox="0 0 280 120" className="w-full h-28">
              <path
                d="M0 95 Q 45 90, 75 50 T 145 28 T 215 76 T 280 96"
                fill="none"
                stroke="#89C2AE"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M0 95 Q 45 90, 75 50 T 145 28 T 215 76 T 280 96 L280 120 L0 120 Z"
                fill="#89C2AE"
                fillOpacity="0.16"
              />
              <circle cx="145" cy="28" r="5" fill="#FFFFFF" />
            </svg>
            <div className="text-center mt-2">
              <span className="font-mono text-[38px] font-medium tabular-nums">01:04</span>
              <p className="text-[11px] text-white/75 mt-1">Notice the urge without acting on it</p>
            </div>
          </div>

          <button type="button" className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold">
            I feel steady now
          </button>
        </div>
        <HomeIndicator dark />
      </div>
    </div>
  );
}

export function Screen26GrayscaleMode() {
  const [mono, setMono] = useState(true);
  return (
    <div className="flex flex-col h-full w-full bg-[#F6F7F7] text-[#111417]">
      <StatusBar />
      <div className="px-5 pt-3">
        <p className="text-[11px] text-[#66707A]">Visual restraint</p>
        <h3 className="text-[21px] font-bold tracking-tight mt-0.5">Calm grayscale mode</h3>
      </div>

      <div className="flex-1 px-5 pt-5">
        <div className="rounded-2xl overflow-hidden border border-[#E2E5E8] bg-white">
          <div className={`transition-all duration-300 ${mono ? 'grayscale contrast-95' : ''}`}>
            <img
              src={ASSETS.botanicalDesk}
              alt="Desk preview"
              referrerPolicy="no-referrer"
              className="w-full h-36 object-cover"
            />
          </div>
          <div className="p-3.5 flex items-center justify-between">
            <span className="text-[12px] font-medium flex items-center gap-1.5">
              {mono ? <Eye className="w-3.5 h-3.5 text-[#1E5E4B]" /> : <Sun className="w-3.5 h-3.5 text-[#66707A]" />}
              {mono ? 'Monochrome active' : 'Standard color'}
            </span>
            <button
              type="button"
              onClick={() => setMono((m) => !m)}
              className="text-[11.5px] font-semibold text-[#1E5E4B]"
            >
              Toggle
            </button>
          </div>
        </div>

        <p className="text-[12px] text-[#555D66] leading-relaxed mt-5">
          Draining bright icon saturation removes instant dopamine cues, making the phone feel like a quiet tool again.
        </p>

        <div className="mt-5 pt-4 border-t border-[#E2E5E8] space-y-2.5 text-[12px]">
          <div className="flex justify-between">
            <span className="text-[#555D66]">Auto-enable</span>
            <span className="font-mono text-[#111417]">9:30 PM nightly</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#555D66]">Exceptions</span>
            <span className="text-[#111417] font-medium">Camera & Photos</span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-2">
        <button
          type="button"
          onClick={() => setMono((m) => !m)}
          className="w-full h-11 rounded-xl bg-[#111417] text-white text-[13px] font-semibold"
        >
          {mono ? 'Restore full color' : 'Enable grayscale'}
        </button>
      </div>
      <HomeIndicator />
    </div>
  );
}

export function Screen27AlternativeActivities() {
  const ideas = [
    { icon: Coffee, title: 'Drink a glass of water', time: '2 min' },
    { icon: Footprints, title: 'Walk around the block', time: '10 min' },
    { icon: BookOpen, title: 'Read four pages', time: '8 min' },
  ];
  return (
    <div className="flex flex-col h-full w-full bg-white text-[#111417]">
      <StatusBar />
      <div className="px-5 pt-3 flex items-start justify-between">
        <div>
          <p className="text-[11px] font-mono text-[#1E5E4B]">Instead of scrolling</p>
          <h3 className="text-[20px] font-bold tracking-tight mt-0.5">Try something real</h3>
        </div>
        <div className="w-8 h-8 rounded-full bg-[#F4F5F6] flex items-center justify-center text-[#555D66]">
          <RefreshCw className="w-3.5 h-3.5" />
        </div>
      </div>

      <div className="px-5 mt-4">
        <div className="rounded-2xl overflow-hidden border border-[#E5E8EC]">
          <img
            src={ASSETS.splashMist}
            alt="Quiet room daylight"
            referrerPolicy="no-referrer"
            className="w-full h-32 object-cover"
          />
          <div className="p-3.5">
            <p className="text-[13px] font-semibold">Step away from every screen</p>
            <p className="text-[11px] text-[#66707A] mt-0.5">Look 20 feet away to rest eye strain</p>
          </div>
        </div>
      </div>

      <div className="flex-1 px-5 mt-4 space-y-2.5">
        {ideas.map(({ icon: Icon, title, time }) => (
          <div key={title} className="flex items-center justify-between p-3 rounded-xl border border-[#E5E8EC] bg-[#FAFBFB]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#E8F1ED] text-[#1E5E4B] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[12.5px] font-medium">{title}</span>
            </div>
            <span className="text-[11px] font-mono text-[#66707A] tabular-nums">{time}</span>
          </div>
        ))}
      </div>
      <HomeIndicator />
    </div>
  );
}
