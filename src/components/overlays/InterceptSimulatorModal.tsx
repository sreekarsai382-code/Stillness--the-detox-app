import React, { useEffect, useMemo, useState } from 'react';
import { ShieldAlert, X, Wind, Check, ArrowLeft } from 'lucide-react';
import { ManagedApp } from '../../types/detox';
import { useDetox } from '../../context/DetoxContext';

interface InterceptSimulatorModalProps {
  app: ManagedApp | null;
  onClose: () => void;
}

type Stage = 'hard-block' | 'open-cap' | 'delay' | 'intention' | 'result';

export function InterceptSimulatorModal({ app, onClose }: InterceptSimulatorModalProps) {
  const { state, recordIntercept } = useDetox();
  const { friction } = state;

  const waitTotal = useMemo(() => {
    if (!app) return 6;
    return Math.min(60, friction.baseWaitSeconds + app.opensToday * friction.incrementPerOpenSeconds);
  }, [app, friction.baseWaitSeconds, friction.incrementPerOpenSeconds]);

  const initialStage: Stage = useMemo(() => {
    if (!app) return 'delay';
    if (!app.shielded) return 'result';
    if (app.mode === 'hard') return 'hard-block';
    if (app.opensToday >= app.openCap) return 'open-cap';
    return 'delay';
  }, [app]);

  const [stage, setStage] = useState<Stage>(initialStage);
  const [secondsLeft, setSecondsLeft] = useState(waitTotal);
  const [reason, setReason] = useState('Reply to a message');
  const [outcome, setOutcome] = useState<'dismissed' | 'continued' | null>(null);

  useEffect(() => {
    if (!app) return;
    setStage(initialStage);
    setSecondsLeft(waitTotal);
    setOutcome(null);
  }, [app, initialStage, waitTotal]);

  useEffect(() => {
    if (!app || stage !== 'delay') return;
    if (secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [app, stage, secondsLeft]);

  if (!app) return null;

  const finish = (choice: 'dismissed' | 'continued', technique: string) => {
    recordIntercept(app.id, app.name, technique, choice, waitTotal);
    setOutcome(choice);
    setStage('result');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0F0E]/92 backdrop-blur-md p-6 text-white"
      role="dialog"
      aria-modal="true"
      aria-label={`Live intercept simulation for ${app.name}`}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close simulator"
        className="absolute top-6 right-6 p-2.5 rounded-full bg-white/10 hover:bg-white/18 text-white/85 cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="w-full max-w-md text-center">
        <p className="font-mono text-[12px] text-[#89C2AE] tracking-wide mb-3">
          Live Intercept Simulation · {app.name}
        </p>

        {stage === 'hard-block' && (
          <div className="space-y-7 py-6">
            <div className="w-16 h-16 rounded-2xl bg-[#1E5E4B]/35 border border-[#7EC0AA]/30 mx-auto flex items-center justify-center text-[#89C2AE]">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div className="space-y-2.5">
              <h2 className="text-[28px] font-bold tracking-tight leading-tight">
                {app.name} is hard locked.
              </h2>
              <p className="text-[15px] text-white/65 leading-relaxed">
                {friction.customPromptMessage}
              </p>
              <p className="text-[12px] font-mono text-white/45 pt-2 tabular-nums">
                Opens today: {app.opensToday} / {app.openCap} · Mode: Hard Shield
              </p>
            </div>
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => finish('dismissed', 'Hard Shield')}
                className="w-full h-12 rounded-xl bg-white text-[#111417] text-[14px] font-semibold hover:bg-white/90 cursor-pointer"
              >
                Leave {app.name}
              </button>
              <button
                type="button"
                onClick={() => setStage('delay')}
                className="w-full py-2 text-[13px] text-white/55 hover:text-white/80 cursor-pointer"
              >
                Simulate mindful delay flow instead
              </button>
            </div>
          </div>
        )}

        {stage === 'open-cap' && (
          <div className="space-y-7 py-6">
            <div className="text-[48px] font-mono font-semibold text-[#89C2AE] tabular-nums">
              {app.opensToday} / {app.openCap}
            </div>
            <div className="space-y-2">
              <h2 className="text-[26px] font-bold tracking-tight">Daily open limit reached</h2>
              <p className="text-[15px] text-white/65 leading-relaxed">
                You capped {app.name} at {app.openCap} visits per day (ScreenZen style). Closing now keeps your streak intact.
              </p>
            </div>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => finish('dismissed', 'Daily Open Cap')}
                className="w-full h-12 rounded-xl bg-white text-[#111417] text-[14px] font-semibold cursor-pointer"
              >
                Close app
              </button>
              <button
                type="button"
                onClick={() => setStage('delay')}
                className="w-full py-2 text-[13px] text-white/55 hover:text-white/80 cursor-pointer"
              >
                Wait {waitTotal}s for emergency check
              </button>
            </div>
          </div>
        )}

        {stage === 'delay' && (
          <div className="space-y-6 py-4">
            <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-[#4D9E85]/22 animate-breathe" />
              <div className="relative w-28 h-28 rounded-full border border-[#89C2AE]/70 bg-[#152420] flex flex-col items-center justify-center">
                <span className="font-mono text-[32px] font-semibold tabular-nums">
                  {secondsLeft}s
                </span>
                {friction.requireBreathingBeforeOpen && (
                  <span className="text-[10px] text-[#89C2AE] flex items-center gap-1 mt-0.5">
                    <Wind className="w-3 h-3" /> Breathe
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-[25px] font-bold tracking-tight">
                {secondsLeft > 0 ? 'Pause before opening' : 'Ready to decide'}
              </h2>
              <p className="text-[14px] text-white/65 leading-relaxed">
                {friction.customPromptMessage}
              </p>
              <p className="text-[12px] font-mono text-white/45 tabular-nums">
                Progressive wait: {friction.baseWaitSeconds}s base + {app.opensToday}×{friction.incrementPerOpenSeconds}s
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => finish('dismissed', friction.requireBreathingBeforeOpen ? 'Breathing Pause' : 'Opening Delay')}
                className="w-full h-12 rounded-xl bg-white text-[#111417] text-[14px] font-semibold cursor-pointer"
              >
                I don’t need {app.name}
              </button>
              <button
                type="button"
                disabled={secondsLeft > 0}
                onClick={() =>
                  friction.requireIntentionPrompt
                    ? setStage('intention')
                    : finish('continued', 'Opening Delay')
                }
                className="w-full h-11 rounded-xl border border-white/15 text-[13px] font-medium text-white/80 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                {secondsLeft > 0 ? `Wait ${secondsLeft}s to continue` : `Continue to ${app.name}`}
              </button>
            </div>
          </div>
        )}

        {stage === 'intention' && (
          <div className="space-y-6 py-4 text-left">
            <div className="text-center">
              <h2 className="text-[24px] font-bold tracking-tight">Why open {app.name} right now?</h2>
              <p className="text-[13px] text-white/60 mt-1.5">
                Pick one clear reason and close after {friction.maxMinutesPerOpen} minutes.
              </p>
            </div>
            <div className="space-y-2.5">
              {['Reply to a message', 'Look up a specific post', 'Share something intentional', 'Just bored / habit'].map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setReason(item)}
                    className={`w-full px-4 py-3 rounded-xl border text-[14px] text-left transition-colors cursor-pointer ${
                      reason === item
                        ? 'bg-[#1E5E4B]/40 border-[#7EC0AA] text-white'
                        : 'bg-white/5 border-white/12 text-white/70 hover:text-white'
                    }`}
                  >
                    {item}
                  </button>
                )
              )}
            </div>
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => finish('dismissed', 'Intention Check')}
                className="w-full h-12 rounded-xl bg-white text-[#111417] text-[14px] font-semibold cursor-pointer"
              >
                Skip and return to calm
              </button>
              <button
                type="button"
                onClick={() => finish('continued', 'Intention Check')}
                className="w-full py-2.5 text-[13px] text-white/65 hover:text-white cursor-pointer"
              >
                Open {app.name} for {friction.maxMinutesPerOpen} min
              </button>
            </div>
          </div>
        )}

        {stage === 'result' && (
          <div className="space-y-6 py-8">
            <div className="w-14 h-14 rounded-full bg-[#1E5E4B]/45 text-[#89C2AE] mx-auto flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h2 className="text-[26px] font-bold tracking-tight">
                {outcome === 'dismissed'
                  ? 'Urge deflected.'
                  : !app.shielded
                  ? `${app.name} is currently unshielded.`
                  : 'Conscious visit logged.'}
              </h2>
              <p className="text-[14px] text-white/65 leading-relaxed">
                {outcome === 'dismissed'
                  ? 'Logged to your Analytics and Urge Deflection history automatically.'
                  : !app.shielded
                  ? 'Enable its shield toggle in Blocking Admin to test intercepts.'
                  : `Reminder timer simulated for ${friction.maxMinutesPerOpen} minutes.`}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-6 rounded-xl bg-white text-[#111417] text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to workspace
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
