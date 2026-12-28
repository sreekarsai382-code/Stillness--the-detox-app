import React, { useEffect, useState } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Check } from 'lucide-react';
import { ASSETS } from '../../data/screens';
import { AmbientSound } from '../../types/detox';
import { useDetox } from '../../context/DetoxContext';
import { calmAudio } from '../../utils/audio';

interface FocusSanctuaryModalProps {
  open: boolean;
  onClose: () => void;
}

type Phase = 'setup' | 'running' | 'pause-confirm' | 'complete';

export function FocusSanctuaryModal({ open, onClose }: FocusSanctuaryModalProps) {
  const { state, recordFocusSession } = useDetox();
  const [phase, setPhase] = useState<Phase>('setup');
  const [label, setLabel] = useState('Quiet deep work');
  const [duration, setDuration] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [ambient, setAmbient] = useState<AmbientSound>('rain');
  const [mood, setMood] = useState(4);

  const shieldedCount = state.apps.filter((a) => a.shielded).length;

  useEffect(() => {
    if (!open) {
      calmAudio.stop();
      setRunning(false);
      return;
    }
    setPhase('setup');
    setSecondsLeft(duration * 60);
    setRunning(false);
  }, [open, duration]);

  useEffect(() => {
    if (open && phase === 'running' && running) {
      calmAudio.play(ambient);
    } else {
      calmAudio.stop();
    }
  }, [open, phase, running, ambient]);

  useEffect(() => {
    if (!open || phase !== 'running' || !running) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          setPhase('complete');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [open, phase, running]);

  if (!open) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = 1 - secondsLeft / Math.max(1, duration * 60);
  const r = 112;
  const circ = 2 * Math.PI * r;

  const handleCompleteSave = () => {
    recordFocusSession(label, duration, Math.max(1, Math.round(duration / 15)), mood, ambient);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#070B0A] text-white flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="OLED Dark Focus Sanctuary"
    >
      <img
        src={ASSETS.darkForest}
        alt="Calm misty pine canopy at dusk"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070B0A]/80 via-[#070B0A]/55 to-[#070B0A]/92 pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between px-6 md:px-10 h-18">
        <span className="font-mono text-[12px] text-[#89C2AE] tracking-wide">
          Focus Sanctuary · {shieldedCount} apps paused
        </span>
        <button
          type="button"
          onClick={() => {
            if (phase === 'running') {
              setPhase('pause-confirm');
            } else {
              calmAudio.stop();
              onClose();
            }
          }}
          className="p-2.5 rounded-full bg-white/10 hover:bg-white/18 text-white/85 cursor-pointer"
          aria-label="Exit focus sanctuary"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center px-6 py-8">
        {phase === 'setup' && (
          <div className="w-full max-w-md space-y-8 text-center">
            <div className="space-y-2">
              <h2 className="text-[32px] font-bold tracking-tight">Enter quiet focus</h2>
              <p className="text-[14px] text-white/60">
                Low-glare OLED mode with synthesized ambient sound.
              </p>
            </div>

            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="What are you focusing on?"
              className="w-full h-12 rounded-xl bg-white/8 border border-white/15 px-4 text-center text-[15px] text-white placeholder:text-white/40 focus:outline-none focus:border-[#89C2AE]"
            />

            <div className="space-y-2.5">
              <p className="text-[12px] text-white/55">Duration</p>
              <div className="grid grid-cols-4 gap-2">
                {[15, 25, 45, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDuration(m)}
                    className={`h-11 rounded-xl font-mono text-[13px] font-semibold border transition-colors cursor-pointer ${
                      duration === m
                        ? 'bg-white text-[#111417] border-white'
                        : 'bg-white/5 border-white/15 text-white/75 hover:bg-white/10'
                    }`}
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-[12px] text-white/55">Soundscape</p>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'silence', label: 'Silence' },
                  { id: 'rain', label: 'Pine rain' },
                  { id: 'brown', label: 'Brown noise' },
                ] as { id: AmbientSound; label: string }[]).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setAmbient(s.id)}
                    className={`h-10 rounded-xl text-[12.5px] font-medium border transition-colors cursor-pointer ${
                      ambient === s.id
                        ? 'bg-[#1E5E4B]/55 border-[#89C2AE] text-white'
                        : 'bg-white/5 border-white/12 text-white/65 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSecondsLeft(duration * 60);
                setPhase('running');
                setRunning(true);
              }}
              className="w-full h-12 rounded-xl bg-white text-[#111417] text-[14px] font-semibold hover:bg-white/92 cursor-pointer"
            >
              Begin {duration}-minute session
            </button>
          </div>
        )}

        {phase === 'running' && (
          <div className="flex flex-col items-center gap-9 text-center">
            <p className="text-[15px] text-white/75">{label || 'Quiet deep work'}</p>

            <div className="relative w-[256px] h-[256px] flex items-center justify-center">
              <svg width="256" height="256" className="-rotate-90">
                <circle
                  cx="128"
                  cy="128"
                  r={r}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="5"
                />
                <circle
                  cx="128"
                  cy="128"
                  r={r}
                  fill="none"
                  stroke="#89C2AE"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={circ * (1 - progress)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-[54px] font-medium tracking-tight tabular-nums leading-none">
                  {mins}:{secs}
                </span>
                <span className="text-[12px] text-white/50 mt-2.5">
                  {running ? 'Stay with one thing' : 'Paused'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setAmbient((a) => (a === 'silence' ? 'rain' : 'silence'))}
                className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/18 flex items-center justify-center cursor-pointer"
                aria-label="Toggle ambient audio"
              >
                {ambient === 'silence' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setRunning((rState) => !rState)}
                className="w-16 h-16 rounded-full bg-white text-[#111417] flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                aria-label={running ? 'Pause timer' : 'Resume timer'}
              >
                {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5 fill-[#111417]" />}
              </button>
              <button
                type="button"
                onClick={() => setPhase('pause-confirm')}
                className="h-12 px-4 rounded-full bg-white/10 hover:bg-white/18 text-[12px] font-medium cursor-pointer"
              >
                End
              </button>
            </div>
          </div>
        )}

        {phase === 'pause-confirm' && (
          <div className="w-full max-w-sm rounded-3xl bg-[#121817] border border-white/15 p-8 text-center space-y-5">
            <h3 className="text-[22px] font-bold tracking-tight">End session early?</h3>
            <p className="text-[14px] text-white/60 leading-relaxed">
              You still have <span className="font-mono text-white tabular-nums">{mins}:{secs}</span> remaining. Leaving now mirrors Forest & Freedom early-exit friction.
            </p>
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPhase('running');
                  setRunning(true);
                }}
                className="w-full h-11 rounded-xl bg-white text-[#111417] text-[13px] font-semibold cursor-pointer"
              >
                Return to focus
              </button>
              <button
                type="button"
                onClick={() => setPhase('complete')}
                className="w-full py-2 text-[12.5px] text-white/60 hover:text-white cursor-pointer"
              >
                Log completed portion & reflect
              </button>
              <button
                type="button"
                onClick={() => {
                  calmAudio.stop();
                  onClose();
                }}
                className="w-full py-1.5 text-[12px] text-white/40 hover:text-white/70 cursor-pointer"
              >
                Discard session
              </button>
            </div>
          </div>
        )}

        {phase === 'complete' && (
          <div className="w-full max-w-sm text-center space-y-7">
            <div className="w-14 h-14 rounded-full bg-[#1E5E4B]/55 text-[#89C2AE] mx-auto flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-[28px] font-bold tracking-tight">Session banked.</h2>
              <p className="text-[14px] text-white/60">
                How calm does your attention feel right now?
              </p>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`h-12 rounded-xl font-mono text-[14px] font-semibold border transition-colors cursor-pointer ${
                    mood === m
                      ? 'bg-[#89C2AE] border-[#89C2AE] text-[#0B0F0E]'
                      : 'bg-white/5 border-white/15 text-white/75'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleCompleteSave}
              className="w-full h-12 rounded-xl bg-white text-[#111417] text-[14px] font-semibold cursor-pointer"
            >
              Save to daily log
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
