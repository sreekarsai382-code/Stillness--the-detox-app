import React, { useEffect, useRef, useState } from 'react';
import { Clock, Wind, Waves, MessageSquare, Eye, RotateCcw, Check, Play, Pause, Shuffle, ImagePlus, Volume2, VolumeX, RefreshCw } from 'lucide-react';
import { AmbientSound, DetoxToolId } from '../../types/detox';
import { useDetox } from '../../context/DetoxContext';
import { BreathCycleLimit, useBreathing478 } from '../../hooks/useBreathing478';
import { useCalmBackgrounds } from '../../hooks/useCalmBackgrounds';
import { calmAudio } from '../../utils/audio';
import { ScenePickerModal } from '../overlays/ScenePickerModal';

interface DetoxToolkitViewProps {
  activeTool: DetoxToolId;
  onSelectTool: (tool: DetoxToolId) => void;
}

const TOOLS: { id: DetoxToolId; label: string; icon: React.ElementType; desc: string }[] = [
  { id: 'delay', label: 'Opening delay', icon: Clock, desc: 'Interrupt autopilot' },
  { id: 'breathing', label: 'Breathing ritual', icon: Wind, desc: 'Reset nervous system' },
  { id: 'urge', label: 'Urge surfing', icon: Waves, desc: '90-second craving wave' },
  { id: 'intention', label: 'Intention check', icon: MessageSquare, desc: 'If-then clarity' },
  { id: 'grayscale', label: 'Grayscale lab', icon: Eye, desc: 'Visual reward drain' },
];

const STAGE_SCRIMS: Record<DetoxToolId, { scrim: string; bg: string }> = {
  delay: {
    scrim: 'from-[#0B1618]/72 via-[#0B1618]/62 to-[#091214]/88',
    bg: 'bg-[#0F1B1D]',
  },
  breathing: {
    scrim: 'from-[#0B1814]/72 via-[#0C1B16]/60 to-[#08120E]/88',
    bg: 'bg-[#0F1C18]',
  },
  urge: {
    scrim: 'from-[#0C1318]/76 via-[#0C1318]/66 to-[#080E12]/90',
    bg: 'bg-[#10181D]',
  },
  intention: {
    scrim: 'from-[#101412]/74 via-[#101412]/68 to-[#0B0F0D]/90',
    bg: 'bg-[#141917]',
  },
  grayscale: {
    scrim: 'from-[#0E1311]/76 via-[#0E1311]/68 to-[#090D0B]/90',
    bg: 'bg-[#121715]',
  },
};

const CYCLE_OPTIONS: { value: BreathCycleLimit; note: string }[] = [
  { value: 3, note: 'Quick' },
  { value: 4, note: 'Recommended' },
  { value: 5, note: 'Extended' },
];

const URGE_TRIGGERS = ['Boredom', 'Stress', 'FOMO', 'Tired', 'Habit'] as const;

const OFFLINE_SWAPS = [
  { title: 'Drink a glass of cold water', time: '2 min' },
  { title: 'Look 20 feet out a window', time: '2 min' },
  { title: 'Take a brisk walk without your phone', time: '8 min' },
  { title: 'Stretch neck and shoulders slowly', time: '3 min' },
  { title: 'Read four pages of a real book', time: '6 min' },
];

export function DetoxToolkitView({ activeTool, onSelectTool }: DetoxToolkitViewProps) {
  const { state, recordIntercept, notify } = useDetox();
  const backgrounds = useCalmBackgrounds();
  const [pickerOpen, setPickerOpen] = useState(false);

  // Opening delay state
  const [delaySeconds, setDelaySeconds] = useState(state.friction.baseWaitSeconds);
  const [delayRunning, setDelayRunning] = useState(false);

  // Synchronized 4-7-8 Breathing state (strict 3 / 4 / 5 cycle cap)
  const [breathLogged, setBreathLogged] = useState(false);
  const [breathAmbient, setBreathAmbient] = useState<AmbientSound>('silence');
  const [breathOfflineIdx, setBreathOfflineIdx] = useState(0);
  const breath = useBreathing478({
    initialCycles: 4,
    initialTempo: 'standard',
    onComplete: ({ totalSeconds }) => {
      recordIntercept(null, 'Mindful Reset', 'Breathing Ritual', 'dismissed', totalSeconds, {
        offlineSwap: OFFLINE_SWAPS[breathOfflineIdx]?.title,
      });
      setBreathLogged(true);
    },
  });

  // 90s Urge Surfing state (60fps smooth rAF curve + calm audio + reflection)
  const [urgeElapsedMs, setUrgeElapsedMs] = useState(0);
  const [urgeRunning, setUrgeRunning] = useState(false);
  const [urgeComplete, setUrgeComplete] = useState(false);
  const [urgeAmbient, setUrgeAmbient] = useState<AmbientSound>('rain');
  const [urgeTrigger, setUrgeTrigger] = useState<string>('Boredom');
  const [urgeNote, setUrgeNote] = useState('');
  const [urgeSwapIdx, setUrgeSwapIdx] = useState(0);
  const urgeLastFrameRef = useRef<number | null>(null);

  // Intention Check state
  const [targetApp, setTargetApp] = useState(state.apps[0]?.name ?? 'Instagram');
  const [intentReason, setIntentReason] = useState('Reply to a specific person');
  const [intentBox, setIntentBox] = useState(5);

  // Grayscale preview state
  const [mono, setMono] = useState(true);

  useEffect(() => {
    setDelaySeconds(state.friction.baseWaitSeconds);
    setDelayRunning(false);
  }, [state.friction.baseWaitSeconds]);

  useEffect(() => {
    if (!delayRunning || delaySeconds <= 0) return;
    const t = setInterval(() => setDelaySeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [delayRunning, delaySeconds]);

  // Smooth 60fps rAF urge wave timer
  useEffect(() => {
    if (!urgeRunning || urgeComplete) {
      urgeLastFrameRef.current = null;
      return;
    }
    let rafId = 0;
    const step = (now: number) => {
      if (urgeLastFrameRef.current === null) urgeLastFrameRef.current = now;
      const dt = Math.min(100, now - urgeLastFrameRef.current);
      urgeLastFrameRef.current = now;
      setUrgeElapsedMs((prev) => {
        const next = Math.min(90000, prev + dt);
        if (next >= 90000) {
          setUrgeRunning(false);
          setUrgeComplete(true);
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      urgeLastFrameRef.current = null;
    };
  }, [urgeRunning, urgeComplete]);

  // Synchronize ambient audio with 4-7-8 breath flow (inhale swell, steady 7s hold, exhale soften, smooth pause/finish fade)
  useEffect(() => {
    if (activeTool !== 'breathing') {
      if (breath.isRunning) {
        breath.pause();
      }
      if (breathAmbient !== 'silence') {
        calmAudio.setBreathSync({ synced: false, phase: 'idle', fill: 0 });
        calmAudio.stop(450);
        setBreathAmbient('silence');
      }
      return;
    }

    if (breathAmbient === 'silence') {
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
      if (calmAudio.getCurrent() !== breathAmbient) {
        calmAudio.play(breathAmbient);
      }
      calmAudio.setBreathSync({
        synced: true,
        phase: breath.phase,
        fill: breath.breathFill,
      });
    } else if (calmAudio.getCurrent() === breathAmbient) {
      calmAudio.setBreathSync({
        synced: true,
        phase: 'idle',
        fill: 0,
      });
    }
  }, [activeTool, breath, breathAmbient]);

  // Calm audio lifecycle for 90s Urge Surfing (plays softly while surfing, fades out on pause/complete/exit)
  useEffect(() => {
    if (activeTool !== 'urge') {
      if (urgeRunning) {
        setUrgeRunning(false);
      }
      if (calmAudio.getCurrent() !== 'silence' && activeTool !== 'breathing') {
        calmAudio.stop(450);
      }
      return;
    }

    if (urgeAmbient === 'silence' || urgeComplete || !urgeRunning) {
      if (calmAudio.getCurrent() !== 'silence' && (urgeAmbient === 'silence' || urgeComplete || urgeElapsedMs > 0)) {
        calmAudio.stop(urgeComplete ? 700 : 450);
      }
      return;
    }

    if (urgeRunning && calmAudio.getCurrent() !== urgeAmbient) {
      calmAudio.setBreathSync({ synced: false, phase: 'idle', fill: 0 });
      calmAudio.play(urgeAmbient);
    }
  }, [activeTool, urgeRunning, urgeComplete, urgeAmbient, urgeElapsedMs]);

  // Fade out ambient sound gently if user navigates away from the toolkit
  useEffect(() => {
    return () => {
      calmAudio.setBreathSync({ synced: false, phase: 'idle', fill: 0 });
      calmAudio.stop(450);
    };
  }, []);

  const selectBreathAmbient = (sound: AmbientSound) => {
    setBreathAmbient(sound);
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

  const selectUrgeAmbient = (sound: AmbientSound) => {
    setUrgeAmbient(sound);
    if (sound === 'silence') {
      calmAudio.stop(450);
      return;
    }
    if (!urgeComplete) {
      calmAudio.setBreathSync({ synced: false, phase: 'idle', fill: 0 });
      calmAudio.play(sound);
    }
  };

  const delayTotal = Math.max(1, state.friction.baseWaitSeconds);
  const delayProgress = 1 - delaySeconds / delayTotal;
  const delayRingRadius = 64;
  const delayRingCirc = 2 * Math.PI * delayRingRadius;

  const breathRingRadius = 86;
  const breathRingCirc = 2 * Math.PI * breathRingRadius;

  const urgeLeft = Math.ceil((90000 - urgeElapsedMs) / 1000);
  const urgeProgress = Math.min(1, urgeElapsedMs / 90000);
  const urgeDotX = Math.round(urgeProgress * 280);
  const urgeDotY = Math.round(
    96 - 68 * Math.exp(-Math.pow((urgeProgress - 0.38) / 0.24, 2))
  );

  const backdrop = STAGE_SCRIMS[activeTool];
  const activeScene = backgrounds.getSceneFor(activeTool);
  const activeToolMeta = TOOLS.find((t) => t.id === activeTool) ?? TOOLS[0];

  return (
    <div className="max-w-[1040px] mx-auto px-6 md:px-10 py-10 md:py-14 space-y-10">
      <div className="max-w-2xl space-y-2.5">
        <p className="font-mono text-[12px] text-[#1E5E4B] dark:text-[#7EC0AA]">
          Anti-Brainrot Practice · 5 Guided Rituals
        </p>
        <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-bold tracking-tight leading-[1.1]">
          Detox toolkit
        </h1>
        <p className="text-[15px] text-[#555D66] dark:text-[#98A6A2] leading-relaxed">
          One calm exercise at a time, framed in quiet natural light. Completing any ritual logs directly to your deflected urges and reclaimed time.
        </p>
      </div>

      {/* Clean segmented ritual picker */}
      <div className="flow-scroll flex items-center gap-2 overflow-x-auto pb-1">
        {TOOLS.map(({ id, label, icon: Icon }) => {
          const active = activeTool === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTool(id)}
              className={`h-10 px-4 rounded-xl text-[13px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#111417] dark:bg-white text-white dark:text-[#111417]'
                  : 'bg-white dark:bg-[#131918] border border-[#E2E5E8] dark:border-[#232D2B] text-[#555D66] dark:text-[#98A6A2] hover:text-[#111417] dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Serene Single-Ritual Photographic Stage */}
      <section
        className={`relative overflow-hidden rounded-3xl ${backdrop.bg} text-white p-8 md:p-14 min-h-[600px] flex flex-col items-center justify-center shadow-sm border border-black/10 dark:border-white/10`}
      >
        <img
          src={activeScene.src}
          alt={activeScene.alt}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
            activeTool === 'grayscale' && mono ? 'grayscale contrast-95' : ''
          }`}
        />
        <div className={`absolute inset-0 bg-gradient-to-b ${backdrop.scrim}`} />

        {/* Quiet background shuffle & upload controls */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              const picked = backgrounds.shuffleSurface(activeTool);
              notify(`Scene changed to ${picked.label}`);
            }}
            title="Jumble background photo"
            aria-label="Jumble background photo"
            className="h-8 px-2.5 rounded-lg bg-black/30 hover:bg-black/50 backdrop-blur-sm border border-white/15 text-white/85 hover:text-white text-[11.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Jumble</span>
          </button>
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            title="Choose or upload background"
            aria-label="Choose or upload background"
            className="h-8 px-2.5 rounded-lg bg-black/30 hover:bg-black/50 backdrop-blur-sm border border-white/15 text-white/85 hover:text-white text-[11.5px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Scene</span>
          </button>
        </div>

        <div className="relative z-10 w-full flex flex-col items-center justify-center">
          {activeTool === 'delay' && (
            <div className="max-w-md w-full text-center space-y-8">
              <p className="font-mono text-[12px] text-[#9DD4C2]">
                Inspired by one sec & ScreenZen
              </p>

              <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
                <svg width="160" height="160" className="-rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r={delayRingRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={delayRingRadius}
                    fill="none"
                    stroke="#89C2AE"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={delayRingCirc}
                    strokeDashoffset={delayRingCirc * (1 - delayProgress)}
                    className="transition-[stroke-dashoffset] duration-700 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-[38px] font-semibold tabular-nums text-white leading-none">
                    {delaySeconds}s
                  </span>
                  <span className="text-[11px] text-white/70 mt-1.5">
                    {delaySeconds === 0 ? 'Complete' : delayRunning ? 'Pausing' : 'Ready'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-[26px] font-bold tracking-tight text-white">
                  {delaySeconds === 0 ? 'Pause complete.' : 'Wait before reaching for the feed'}
                </h2>
                <p className="text-[14.5px] text-white/80 leading-relaxed">
                  Even a {state.friction.baseWaitSeconds}-second speed bump gives your prefrontal cortex time to override an automatic habit loop.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                {delaySeconds > 0 ? (
                  <button
                    type="button"
                    onClick={() => setDelayRunning((r) => !r)}
                    className="h-11 px-6 rounded-xl bg-white text-[#111417] text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    {delayRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                    {delayRunning ? 'Pause timer' : 'Start delay'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      recordIntercept(null, targetApp, 'Opening Delay', 'dismissed', state.friction.baseWaitSeconds);
                      setDelaySeconds(state.friction.baseWaitSeconds);
                      setDelayRunning(false);
                    }}
                    className="h-11 px-6 rounded-xl bg-[#89C2AE] text-[#0B1411] text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4" /> Close impulse & log
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDelaySeconds(state.friction.baseWaitSeconds);
                    setDelayRunning(false);
                  }}
                  className="h-11 px-4 rounded-xl bg-white/10 border border-white/20 text-white text-[13px] font-medium inline-flex items-center gap-1.5 hover:bg-white/15 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>
          )}

          {activeTool === 'breathing' && (
            <div className="max-w-lg w-full text-center space-y-7">
              {/* Top cycle & cadence status */}
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] font-mono text-white/80 tabular-nums">
                <span className="text-[#9DD4C2]">Breathing Ritual</span>
                <span>
                  {breath.isComplete
                    ? `${breath.cycleLimit} of ${breath.cycleLimit} cycles complete`
                    : `Cycle ${breath.cycleIndex} of ${breath.cycleLimit}`}
                </span>
                <span>
                  {breath.elapsedSeconds}s / {breath.totalSeconds}s
                </span>
              </div>

              {/* Cycle count & tempo selectors — always mounted so screen never jumps on completion */}
              <div
                className={`flex flex-wrap items-center justify-center gap-3 min-h-[2.5rem] transition-opacity duration-300 ${
                  breath.isComplete ? 'opacity-45 pointer-events-none' : 'opacity-100'
                }`}
              >
                <div className="inline-flex items-center bg-black/30 border border-white/15 rounded-xl p-1 gap-1">
                  {CYCLE_OPTIONS.map((opt) => {
                    const active = breath.cycleLimit === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setBreathLogged(false);
                          breath.setCycleLimit(opt.value);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#111417]'
                            : 'text-white/75 hover:text-white'
                        }`}
                      >
                        {opt.value} cycles
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex items-center bg-black/30 border border-white/15 rounded-xl p-1 gap-1">
                  {([
                    { id: 'standard' as const, label: '4·7·8s' },
                    { id: 'gentle' as const, label: '3·5·6s gentle' },
                  ]).map((t) => {
                    const active = breath.tempo === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setBreathLogged(false);
                          breath.setTempo(t.id);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[12px] font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#89C2AE] text-[#0B1411]'
                            : 'text-white/75 hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Continuous 4-7-8 orbit ring + fluid scaling orb that pauses steadily at 7s Hold */}
              <div className="relative w-56 h-56 mx-auto flex items-center justify-center shrink-0">
                <svg
                  width="224"
                  height="224"
                  viewBox="0 0 224 224"
                  className="absolute inset-0 -rotate-90 pointer-events-none"
                >
                  <circle
                    cx="112"
                    cy="112"
                    r={breathRingRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="3"
                  />
                  {/* Quiet phase transition dots at 4s (21%) and 11s (58%) */}
                  <circle
                    cx={112 + breathRingRadius * Math.cos((2 * Math.PI * 4) / 19)}
                    cy={112 + breathRingRadius * Math.sin((2 * Math.PI * 4) / 19)}
                    r="2.5"
                    fill="rgba(255,255,255,0.45)"
                  />
                  <circle
                    cx={112 + breathRingRadius * Math.cos((2 * Math.PI * 11) / 19)}
                    cy={112 + breathRingRadius * Math.sin((2 * Math.PI * 11) / 19)}
                    r="2.5"
                    fill="rgba(255,255,255,0.45)"
                  />
                  <circle
                    cx="112"
                    cy="112"
                    r={breathRingRadius}
                    fill="none"
                    stroke="#89C2AE"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={breathRingCirc}
                    strokeDashoffset={breathRingCirc * (1 - breath.cycleProgress)}
                  />
                </svg>

                {/* Fluid breathing halo — expands on Inhale, holds completely still on 7s Hold, contracts on Exhale */}
                <div
                  className="absolute w-36 h-36 rounded-full bg-[#89C2AE]/22 border border-[#9DD4C2]/30 will-change-transform"
                  style={{
                    transform: `scale(${(breath.circleScale * 1.18).toFixed(4)})`,
                  }}
                />
                <div
                  className="relative w-36 h-36 rounded-full bg-[#1E5E4B]/90 border border-[#9DD4C2]/55 shadow-lg flex flex-col items-center justify-center will-change-transform"
                  style={{
                    transform: `scale(${breath.circleScale.toFixed(4)})`,
                  }}
                >
                  <span className="text-[18px] font-semibold text-white tracking-tight">
                    {breath.phaseLabel}
                  </span>
                  <span className="font-mono text-[32px] font-semibold text-[#D6F0E6] leading-none mt-1 tabular-nums">
                    {breath.phase === 'idle'
                      ? '4·7·8'
                      : breath.phase === 'complete'
                      ? '—'
                      : breath.displayCount}
                  </span>
                </div>
              </div>

              {/* Continuous proportional 4-7-8 timeline bar — always mounted so screen never jumps */}
              <div
                className={`max-w-sm mx-auto w-full space-y-2.5 transition-opacity duration-300 ${
                  breath.isComplete ? 'opacity-65' : 'opacity-100'
                }`}
              >
                <div className="relative h-1.5 rounded-full bg-white/15 overflow-hidden">
                  {/* Subtle hairline dividers marking exact 4s (21.05%) and 11s (57.89%) cadence boundaries */}
                  <span
                    className="absolute top-0 bottom-0 w-px bg-white/30 z-10 pointer-events-none"
                    style={{ left: '21.05%' }}
                  />
                  <span
                    className="absolute top-0 bottom-0 w-px bg-white/30 z-10 pointer-events-none"
                    style={{ left: '57.89%' }}
                  />
                  <div
                    className="h-full rounded-full bg-[#89C2AE]"
                    style={{ width: `${(breath.cycleProgress * 100).toFixed(2)}%` }}
                  />
                </div>
                <div className="relative h-4 font-mono text-[10.5px]">
                  <span
                    className={`absolute left-0 transition-opacity duration-300 ${
                      breath.phase === 'inhale' ? 'text-white opacity-100' : 'text-white/55 opacity-80'
                    }`}
                  >
                    Inhale
                  </span>
                  <span
                    className={`absolute -translate-x-1/2 transition-opacity duration-300 ${
                      breath.phase === 'hold' ? 'text-white opacity-100' : 'text-white/55 opacity-80'
                    }`}
                    style={{ left: '39.47%' }}
                  >
                    Hold
                  </span>
                  <span
                    className={`absolute right-0 transition-opacity duration-300 ${
                      breath.phase === 'exhale' ? 'text-white opacity-100' : 'text-white/55 opacity-80'
                    }`}
                  >
                    Exhale
                  </span>
                </div>
              </div>

              {/* Fixed-height copy block so text changes never shift surrounding layout */}
              <div className="space-y-2 max-w-lg mx-auto h-[5.75rem] flex flex-col justify-center">
                <h2 className="text-[24px] font-bold tracking-tight text-white">
                  {breath.isComplete
                    ? 'Take a quiet moment before returning.'
                    : breath.phase === 'idle'
                    ? 'Reset your nervous system'
                    : breath.phaseCue}
                </h2>
                <p className="text-[14px] text-white/80 leading-relaxed">
                  {breath.isComplete
                    ? `Completed ${breath.cycleLimit} cycles (${breath.totalSeconds}s).${
                        breathLogged ? ' Saved to your reclaimed log.' : ''
                      }`
                    : breath.phase === 'idle'
                    ? 'Smooth inhale for 4, quiet pause for 7, slow release for 8.'
                    : `${breath.tempo === 'standard' ? 'Standard' : 'Gentle'} 4:7:8 rhythm · cycle ${breath.cycleIndex} of ${breath.cycleLimit}`}
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1 min-h-[2.75rem]">
                  {breath.isComplete ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setBreathLogged(false);
                          breath.reset();
                          if (breathAmbient !== 'silence') {
                            calmAudio.stop(450);
                            setBreathAmbient('silence');
                          }
                        }}
                        className="h-11 px-6 rounded-xl bg-white text-[#111417] text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Check className="w-4 h-4 text-[#1E5E4B]" /> Done & return
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBreathLogged(false);
                          breath.start();
                        }}
                        className="h-11 px-4 rounded-xl bg-white/10 border border-white/20 text-white text-[13px] font-medium inline-flex items-center gap-1.5 hover:bg-white/15 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Repeat {breath.cycleLimit} cycles
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={breath.toggle}
                        className="h-11 px-6 rounded-xl bg-white text-[#111417] text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                      >
                        {breath.isRunning ? (
                          <>
                            <Pause className="w-3.5 h-3.5" /> Pause pacer
                          </>
                        ) : breath.isPaused ? (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" /> Resume breathing
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" /> Start {breath.cycleLimit} cycles
                          </>
                        )}
                      </button>
                      {(breath.isRunning || breath.isPaused) && (
                        <button
                          type="button"
                          onClick={() => {
                            setBreathLogged(false);
                            breath.reset();
                          }}
                          className="h-11 px-4 rounded-xl bg-white/10 border border-white/20 text-white text-[13px] font-medium inline-flex items-center gap-1.5 hover:bg-white/15 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Reset
                        </button>
                      )}
                    </>
                  )}
                </div>

                {breath.isComplete && (
                  <div className="max-w-sm mx-auto rounded-2xl bg-black/30 border border-white/15 px-4 py-3 flex items-center justify-between gap-3 text-left">
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono text-[#9DD4C2]">Offline idea next</p>
                      <p className="text-[13px] font-medium text-white truncate">
                        {OFFLINE_SWAPS[breathOfflineIdx].title} · {OFFLINE_SWAPS[breathOfflineIdx].time}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBreathOfflineIdx((i) => (i + 1) % OFFLINE_SWAPS.length)}
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white cursor-pointer shrink-0"
                      aria-label="Try another offline activity"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Ambient Soundscape Toggle */}
              <div className="pt-1 space-y-2">
                <div
                  className="inline-flex flex-wrap items-center justify-center bg-black/30 border border-white/15 rounded-xl p-1 gap-1"
                  role="group"
                  aria-label="Breathing ambient soundscape"
                >
                  {([
                    { id: 'silence' as const, label: 'Silence' },
                    { id: 'rain' as const, label: 'Rain' },
                    { id: 'forest' as const, label: 'Forest wind' },
                    { id: 'delta' as const, label: 'Delta waves' },
                  ]).map((opt) => {
                    const active = breathAmbient === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => selectBreathAmbient(opt.id)}
                        className={`h-8 px-3 rounded-lg text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? opt.id === 'silence'
                              ? 'bg-white/20 text-white'
                              : 'bg-[#89C2AE] text-[#0B1411] font-semibold'
                            : 'text-white/75 hover:text-white'
                        }`}
                      >
                        {opt.id === 'silence' ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          active && <Volume2 className="w-3.5 h-3.5" />
                        )}
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="h-4 text-[11px] text-white/60">
                  {breathAmbient === 'silence'
                    ? 'Optional offline soundscape · syncs to your 4·7·8 breath'
                    : breath.isComplete
                    ? 'Sound paused gently for rest · tap Repeat to resume sync'
                    : breath.isPaused
                    ? 'Sound paused with pacer · tap Resume to continue sync'
                    : breath.isRunning
                    ? breathAmbient === 'delta'
                      ? 'Delta waves synced to breath · headphones recommended'
                      : `${breathAmbient === 'forest' ? 'Forest wind' : 'Rain'} synced · swells on inhale, steady on hold`
                    : breathAmbient === 'delta'
                    ? '2.5 Hz delta ready · headphones best, syncs on Start'
                    : `${breathAmbient === 'forest' ? 'Forest wind' : 'Rain'} ready · swells on inhale, steady on hold`}
                </p>
              </div>

              <p className="text-[11.5px] text-white/60 max-w-sm mx-auto leading-relaxed">
                Capped at 5 cycles per session. Stop and breathe normally if you feel lightheaded, and never practice while driving.
              </p>
            </div>
          )}

          {activeTool === 'urge' && (
            <div className="max-w-lg w-full text-center space-y-7">
              <p className="font-mono text-[12px] text-[#9DD4C2]">
                Clinical urge surfing · 90 seconds
              </p>

              {!urgeComplete ? (
                <>
                  <div className="space-y-4">
                    <svg viewBox="0 0 280 120" className="w-full h-36">
                      <path
                        d="M0 96 C 60 96, 75 28, 110 28 C 145 28, 175 94, 280 96"
                        fill="none"
                        stroke="#89C2AE"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M0 96 C 60 96, 75 28, 110 28 C 145 28, 175 94, 280 96 L280 120 L0 120 Z"
                        fill="rgba(137,194,174,0.16)"
                      />
                      <circle cx={urgeDotX} cy={urgeDotY} r="6" fill="#FFFFFF" />
                    </svg>
                    <p className="font-mono text-[44px] font-semibold tabular-nums leading-none text-white">
                      {String(Math.floor(urgeLeft / 60)).padStart(2, '0')}:
                      {String(urgeLeft % 60).padStart(2, '0')}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-[26px] font-bold tracking-tight text-white">
                      {urgeProgress > 0.55
                        ? 'The crest is fading on its own'
                        : urgeProgress > 0.25
                        ? 'Notice the pull crest without acting'
                        : 'Notice the wave without riding it'}
                    </h2>
                    <p className="text-[14.5px] text-white/80 leading-relaxed">
                      Checking urges crest sharply and dissolve in under two minutes when you pause without feeding them.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setUrgeRunning((r) => !r)}
                      className="h-11 px-6 rounded-xl bg-white text-[#111417] text-[13.5px] font-semibold inline-flex items-center gap-2 cursor-pointer"
                    >
                      {urgeRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      {urgeRunning ? 'Pause wave' : urgeElapsedMs > 0 ? 'Resume wave' : 'Start 90s timer'}
                    </button>
                    {urgeElapsedMs > 2000 && (
                      <button
                        type="button"
                        onClick={() => {
                          setUrgeRunning(false);
                          setUrgeComplete(true);
                        }}
                        className="h-11 px-4 rounded-xl bg-[#89C2AE] text-[#0B1411] text-[13px] font-semibold cursor-pointer"
                      >
                        Urge steadied
                      </button>
                    )}
                    {urgeElapsedMs > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setUrgeElapsedMs(0);
                          setUrgeRunning(false);
                          setUrgeComplete(false);
                          calmAudio.stop(450);
                        }}
                        className="h-11 px-4 rounded-xl bg-white/10 border border-white/20 text-white text-[13px] font-medium hover:bg-white/15 cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>

                  {/* Calm Soundscape Toggle for Urge Surfing */}
                  <div className="pt-1 space-y-2">
                    <div
                      className="inline-flex flex-wrap items-center justify-center bg-black/30 border border-white/15 rounded-xl p-1 gap-1"
                      role="group"
                      aria-label="Urge surfing ambient soundscape"
                    >
                      {([
                        { id: 'silence' as const, label: 'Silence' },
                        { id: 'rain' as const, label: 'Rain' },
                        { id: 'forest' as const, label: 'Forest wind' },
                        { id: 'delta' as const, label: 'Delta waves' },
                      ]).map((opt) => {
                        const active = urgeAmbient === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => selectUrgeAmbient(opt.id)}
                            className={`h-8 px-3 rounded-lg text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              active
                                ? opt.id === 'silence'
                                  ? 'bg-white/20 text-white'
                                  : 'bg-[#89C2AE] text-[#0B1411] font-semibold'
                                : 'text-white/75 hover:text-white'
                            }`}
                          >
                            {opt.id === 'silence' ? (
                              <VolumeX className="w-3.5 h-3.5" />
                            ) : (
                              active && <Volume2 className="w-3.5 h-3.5" />
                            )}
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="h-4 text-[11px] text-white/60">
                      {urgeAmbient === 'silence'
                        ? 'Optional calming audio while riding out the urge'
                        : urgeRunning
                        ? `${urgeAmbient === 'rain' ? 'Gentle rain' : urgeAmbient === 'forest' ? 'Forest wind' : 'Delta waves'} playing · fades out when urge settles`
                        : 'Sound pauses when paused · tap Start to surf with calm audio'}
                    </p>
                  </div>
                </>
              ) : (
                <div className="space-y-5 text-left max-w-md mx-auto">
                  <div className="text-center space-y-1.5">
                    <h2 className="text-[24px] font-bold tracking-tight text-white">
                      You rode the wave calmly.
                    </h2>
                    <p className="text-[13.5px] text-white/75">
                      Tag what sparked the pull and pick an offline swap before returning.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[12px] text-white/75">What sparked the urge?</span>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Urge trigger tag">
                      {URGE_TRIGGERS.map((tag) => {
                        const selected = urgeTrigger === tag;
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setUrgeTrigger(tag)}
                            className={`h-8 px-3 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#89C2AE] border-[#89C2AE] text-[#0B1411] font-semibold'
                                : 'bg-black/30 border-white/20 text-white/80 hover:text-white'
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={urgeNote}
                    onChange={(e) => setUrgeNote(e.target.value)}
                    placeholder="Quick reflection note (optional)..."
                    aria-label="Reflection note"
                    className="w-full h-10 rounded-xl border border-white/20 bg-black/35 backdrop-blur-sm px-3.5 text-[13px] text-white placeholder:text-white/45 focus:outline-none focus:border-[#89C2AE]"
                  />

                  <div className="rounded-2xl bg-black/35 border border-white/15 p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-[#9DD4C2]">Offline alternative</p>
                      <p className="text-[13.5px] font-medium text-white truncate">
                        {OFFLINE_SWAPS[urgeSwapIdx].title} · {OFFLINE_SWAPS[urgeSwapIdx].time}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUrgeSwapIdx((i) => (i + 1) % OFFLINE_SWAPS.length)}
                      className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white cursor-pointer shrink-0"
                      aria-label="Shuffle offline swap idea"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        recordIntercept(
                          null,
                          'Craving Wave',
                          'Urge Surfing',
                          'dismissed',
                          Math.max(5, Math.round(urgeElapsedMs / 1000)),
                          {
                            trigger: urgeTrigger,
                            note: urgeNote.trim() || undefined,
                            offlineSwap: OFFLINE_SWAPS[urgeSwapIdx].title,
                          }
                        );
                        setUrgeElapsedMs(0);
                        setUrgeRunning(false);
                        setUrgeComplete(false);
                        setUrgeNote('');
                      }}
                      className="flex-1 h-11 rounded-xl bg-white text-[#111417] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Check className="w-4 h-4 text-[#1E5E4B]" /> Save reflection & log win
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUrgeElapsedMs(0);
                        setUrgeRunning(false);
                        setUrgeComplete(false);
                      }}
                      className="h-11 px-4 rounded-xl bg-white/10 border border-white/20 text-white text-[13px] font-medium hover:bg-white/15 cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTool === 'intention' && (
            <div className="max-w-md w-full space-y-6">
              <div className="text-center space-y-1.5">
                <p className="font-mono text-[12px] text-[#9DD4C2]">
                  Implementation intention · Clearspace style
                </p>
                <h2 className="text-[26px] font-bold tracking-tight text-white">State your reason first</h2>
              </div>

              <div className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-[12.5px] text-white/80">App you feel pulled toward</span>
                  <select
                    value={targetApp}
                    onChange={(e) => setTargetApp(e.target.value)}
                    className="w-full h-11 rounded-xl border border-white/20 bg-black/40 backdrop-blur-sm text-white px-3.5 text-[14px]"
                  >
                    {state.apps.map((a) => (
                      <option key={a.id} value={a.name} className="text-[#111417]">
                        {a.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="space-y-2">
                  <span className="text-[12.5px] text-white/80">Honest reason</span>
                  {[
                    'Reply to a specific person',
                    'Look up a single piece of information',
                    'Share something intentional',
                    'Avoid boredom or hard task',
                  ].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setIntentReason(r)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-[13.5px] cursor-pointer transition-colors ${
                        intentReason === r
                          ? 'border-[#89C2AE] bg-[#1E5E4B]/70 text-white font-medium'
                          : 'border-white/20 bg-black/25 text-white/85 hover:bg-black/40'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  {[2, 5, 10].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setIntentBox(m)}
                      className={`h-10 rounded-xl font-mono text-[12.5px] font-semibold border cursor-pointer ${
                        intentBox === m
                          ? 'bg-white text-[#111417] border-transparent'
                          : 'border-white/20 bg-black/25 text-white/85 hover:bg-black/40'
                      }`}
                    >
                      {m} min cap
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    recordIntercept(null, targetApp, 'Intention Check', 'dismissed', 10, {
                      trigger: intentReason,
                    })
                  }
                  className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13.5px] font-semibold cursor-pointer"
                >
                  Skip opening {targetApp}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    recordIntercept(null, targetApp, 'Intention Check', 'continued', 10, {
                      trigger: intentReason,
                    })
                  }
                  className="w-full py-2 text-[13px] text-white/75 hover:text-white cursor-pointer"
                >
                  Log {intentBox}-minute mindful visit
                </button>
              </div>
            </div>
          )}

          {activeTool === 'grayscale' && (
            <div className="max-w-xl w-full space-y-7 text-center">
              <div className="space-y-1.5">
                <p className="font-mono text-[12px] text-[#9DD4C2]">
                  Display friction · Visual restraint
                </p>
                <h2 className="text-[26px] font-bold tracking-tight text-white">
                  Drain icon dopamine cues
                </h2>
              </div>

              <div className="rounded-2xl overflow-hidden border border-white/20 shadow-lg bg-black/20">
                <img
                  src={activeScene.src}
                  alt={activeScene.alt}
                  referrerPolicy="no-referrer"
                  className={`w-full h-64 object-cover transition-all duration-700 ${
                    mono ? 'grayscale contrast-95' : ''
                  }`}
                />
              </div>

              <p className="text-[14px] text-white/85 leading-relaxed max-w-md mx-auto">
                On iOS, set <strong className="text-white">Accessibility → Color Filters → Grayscale</strong> and triple-click the side button before evenings. On Android, use <strong className="text-white">Bedtime Mode</strong>.
              </p>

              <button
                type="button"
                onClick={() => setMono((m) => !m)}
                className="h-11 px-6 rounded-xl bg-white text-[#111417] text-[13.5px] font-semibold cursor-pointer"
              >
                {mono ? 'Preview full color' : 'Preview monochrome calm'}
              </button>
            </div>
          )}
        </div>
      </section>

      <ScenePickerModal
        open={pickerOpen}
        surfaceLabel={activeToolMeta.label}
        surfaceId={activeTool}
        activeSceneId={activeScene.id}
        scenes={backgrounds.allScenes}
        onClose={() => setPickerOpen(false)}
        onSelect={(sceneId) => {
          backgrounds.selectScene(activeTool, sceneId);
          notify('Background updated');
        }}
        onShuffle={() => {
          const picked = backgrounds.shuffleSurface(activeTool);
          notify(`Scene changed to ${picked.label}`);
        }}
        onApplyToAll={(sceneId) => {
          backgrounds.applyToAll(sceneId);
          notify('Applied backdrop to all scenes');
        }}
        onReset={() => {
          backgrounds.resetSurface(activeTool);
          notify('Restored default scene');
        }}
        onUpload={async (file) => {
          const res = await backgrounds.uploadCustomScene(file, activeTool);
          if (res.ok) notify(`Added "${res.scene.label}"`);
          return res;
        }}
        onRemoveCustom={(id) => {
          backgrounds.removeCustomScene(id);
          notify('Custom photo removed');
        }}
      />
    </div>
  );
}
