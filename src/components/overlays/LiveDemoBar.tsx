import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
  ArrowRight,
} from 'lucide-react';
import { APP_TEARDOWNS } from '../../data/research';
import { useDetox } from '../../context/DetoxContext';
import { DetoxToolId, ManagedApp, NavSection } from '../../types/detox';

export type DemoMode = 'guided' | 'reel';

interface DemoStep {
  code: string;
  title: string;
  narration: string;
  section: NavSection;
  tool?: DetoxToolId;
  scrollToId?: string;
  actionLabel: string;
  secondaryLabel?: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    code: '01',
    title: 'Calm Home Sanctuary',
    narration:
      'Designed with deliberate open air — one quiet daily ring and a single focus action instead of a noisy dashboard.',
    section: 'home',
    actionLabel: 'Open OLED Focus Mode',
  },
  {
    code: '02',
    title: 'Real App Research',
    narration:
      'Verified teardowns of one sec (PNAS 57% reduction study), Opal, ScreenZen, Jomo, Freedom, Forest, and Clearspace.',
    section: 'research',
    actionLabel: 'Apply one sec preset live',
  },
  {
    code: '03',
    title: 'Blocking Admin & Strict Lock',
    narration:
      'Manage daily open caps, escalating delays, domain rules, and anti-bypass Strict Lock safeguards.',
    section: 'blocking',
    actionLabel: 'Test Strict Lock override',
  },
  {
    code: '04',
    title: 'Live App Intercept',
    narration:
      'Experience the exact pause wall, progressive wait timer, and intention check that interrupts autopilot scrolling.',
    section: 'blocking',
    actionLabel: 'Simulate app intercept',
  },
  {
    code: '05',
    title: 'Breathing & Urge Surfing',
    narration:
      'Calm single-ritual stage for the Breathing Ritual and the 90-second craving wave — every win logs to local storage.',
    section: 'detox',
    tool: 'breathing',
    actionLabel: 'Switch to 90s urge wave',
  },
  {
    code: '06',
    title: 'Heatmap & Digital Sunset',
    narration:
      'Spot peak distraction hours, protect any hot window in one click, and schedule your nightly grayscale wind-down.',
    section: 'analytics',
    scrollToId: 'heatmap-sunset',
    actionLabel: 'Toggle Digital Sunset',
  },
  {
    code: '07',
    title: 'OLED Focus & 50-Screen Atlas',
    narration:
      'Step into low-glare focus with offline rain ambience, or inspect all 50 mobile reference screens mapped to real apps.',
    section: 'atlas',
    actionLabel: 'Launch OLED Focus Mode',
    secondaryLabel: 'Stay on Atlas',
  },
];

const REEL_STEP_MS = 8500; // 7 * 8.5s ≈ 60 seconds total
const TICK_MS = 100;

interface LiveDemoBarProps {
  open: boolean;
  onClose: () => void;
  pausedByModal: boolean;
  onNavigate: (section: NavSection) => void;
  onSelectTool: (tool: DetoxToolId) => void;
  onOpenFocus: () => void;
  onSimulateApp: (app: ManagedApp) => void;
}

export function LiveDemoBar({
  open,
  onClose,
  pausedByModal,
  onNavigate,
  onSelectTool,
  onOpenFocus,
  onSimulateApp,
}: LiveDemoBarProps) {
  const {
    state,
    applyTeardownPreset,
    armStrictLock,
    requestUnlockModal,
    isLockEnforced,
    updateBedtime,
    notify,
  } = useDetox();

  const [stepIndex, setStepIndex] = useState(0);
  const [mode, setMode] = useState<DemoMode>('guided');
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  const step = DEMO_STEPS[stepIndex];

  // Reset cleanly whenever opened
  useEffect(() => {
    if (!open) return;
    setStepIndex(0);
    setElapsedMs(0);
    setIsPlaying(false);
    setMode('guided');
    onNavigate('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Apply view sync when stepIndex changes
  const goToStep = (nextIndex: number) => {
    const wrapped = (nextIndex + DEMO_STEPS.length) % DEMO_STEPS.length;
    const target = DEMO_STEPS[wrapped];
    setStepIndex(wrapped);
    setElapsedMs(0);
    onNavigate(target.section);
    if (target.tool) {
      onSelectTool(target.tool);
    }
    if (target.scrollToId) {
      setTimeout(() => {
        const el = document.getElementById(target.scrollToId!);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Auto-advance timer for 60s Reel mode
  useEffect(() => {
    if (!open || mode !== 'reel' || !isPlaying || pausedByModal) return;
    const timer = setInterval(() => {
      setElapsedMs((prev) => {
        const next = prev + TICK_MS;
        if (next >= REEL_STEP_MS) {
          setStepIndex((curr) => {
            const nextStepIdx = curr + 1;
            if (nextStepIdx >= DEMO_STEPS.length) {
              setIsPlaying(false);
              notify('60-second live demo complete');
              return curr;
            }
            const target = DEMO_STEPS[nextStepIdx];
            onNavigate(target.section);
            if (target.tool) onSelectTool(target.tool);
            if (target.scrollToId) {
              setTimeout(() => {
                document.getElementById(target.scrollToId!)?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                });
              }, 120);
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            return nextStepIdx;
          });
          return 0;
        }
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [open, mode, isPlaying, pausedByModal, onNavigate, onSelectTool, notify]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!open || pausedByModal) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT') {
        return;
      }
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToStep(stepIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToStep(stepIndex - 1);
      } else if (e.key === ' ' && mode === 'reel') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pausedByModal, stepIndex, mode, onClose]);

  if (!open) return null;

  const progress = mode === 'reel' ? Math.min(1, elapsedMs / REEL_STEP_MS) : (stepIndex + 1) / DEMO_STEPS.length;

  const handleModeSwitch = (nextMode: DemoMode) => {
    setMode(nextMode);
    setElapsedMs(0);
    if (nextMode === 'reel') {
      setIsPlaying(true);
    } else {
      setIsPlaying(false);
    }
  };

  const handlePrimaryAction = () => {
    // Always pause auto-reel when launching a hands-on interaction
    if (mode === 'reel') setIsPlaying(false);

    switch (step.code) {
      case '01':
      case '07':
        onOpenFocus();
        break;
      case '02': {
        const oneSec = APP_TEARDOWNS.find((a) => a.id === 'one-sec') ?? APP_TEARDOWNS[0];
        if (applyTeardownPreset(oneSec)) {
          goToStep(2);
        }
        break;
      }
      case '03': {
        if (!isLockEnforced) {
          armStrictLock(15, 'phrase');
        }
        requestUnlockModal();
        break;
      }
      case '04': {
        const firstApp = state.apps.find((a) => a.shielded) ?? state.apps[0];
        if (firstApp) onSimulateApp(firstApp);
        break;
      }
      case '05':
        onSelectTool('urge');
        notify('Switched to 90-second urge surfing wave');
        break;
      case '06': {
        const nextVal = !state.bedtime.enabled;
        updateBedtime({ enabled: nextVal });
        notify(nextVal ? 'Bedtime digital sunset enabled' : 'Bedtime digital sunset paused');
        break;
      }
      default:
        break;
    }
  };

  return (
    <aside
      aria-label="Live interactive demonstration"
      className="fixed bottom-18 lg:bottom-5 left-4 right-4 lg:left-[264px] lg:right-6 z-40 flex justify-center pointer-events-none"
    >
      <div className="pointer-events-auto animate-toast w-full max-w-[820px] rounded-2xl bg-white/95 dark:bg-[#121917]/95 backdrop-blur-md border border-[#DCE0E4] dark:border-[#283532] shadow-[0_18px_48px_-16px_rgba(11,15,14,0.28)] overflow-hidden">
        {/* Hairline progress bar */}
        <div className="h-[3px] w-full bg-[#ECEEF0] dark:bg-[#1D2624]">
          <div
            className="h-full bg-[#1E5E4B] dark:bg-[#7EC0AA] transition-all duration-150"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        <div className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Step text */}
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
              <span className="font-mono font-semibold text-[#1E5E4B] dark:text-[#7EC0AA] tabular-nums">
                {step.code} / {String(DEMO_STEPS.length).padStart(2, '0')}
              </span>
              <span className="text-[#C0C6CE] dark:text-[#2F3D39]" aria-hidden="true">·</span>
              <span className="font-semibold text-[#111417] dark:text-[#F1F5F3]">
                {step.title}
              </span>
              {mode === 'reel' && pausedByModal && (
                <span className="text-[#66707A] dark:text-[#98A6A2]">· Paused while testing</span>
              )}
            </div>
            <p className="text-[13px] text-[#555D66] dark:text-[#98A6A2] leading-snug">
              {step.narration}
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="h-9 px-3.5 rounded-xl bg-[#1E5E4B] hover:bg-[#154336] dark:bg-[#7EC0AA] dark:hover:bg-[#95CEBA] text-white dark:text-[#0B0F0E] text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {step.actionLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-1 p-0.5 bg-[#ECEEF0] dark:bg-[#1B2422] rounded-lg">
              <button
                type="button"
                onClick={() => handleModeSwitch('guided')}
                className={`px-2.5 py-1 rounded-md text-[11.5px] font-semibold whitespace-nowrap cursor-pointer ${
                  mode === 'guided'
                    ? 'bg-white dark:bg-[#0B0F0E] text-[#111417] dark:text-white shadow-sm'
                    : 'text-[#555D66] dark:text-[#98A6A2]'
                }`}
              >
                Guided
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('reel')}
                className={`px-2.5 py-1 rounded-md text-[11.5px] font-semibold whitespace-nowrap cursor-pointer ${
                  mode === 'reel'
                    ? 'bg-white dark:bg-[#0B0F0E] text-[#111417] dark:text-white shadow-sm'
                    : 'text-[#555D66] dark:text-[#98A6A2]'
                }`}
              >
                60s Reel
              </button>
            </div>

            {mode === 'reel' && (
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause auto tour' : 'Play auto tour'}
                className="w-9 h-9 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] flex items-center justify-center hover:bg-[#F4F5F6] dark:hover:bg-white/5 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => goToStep(stepIndex - 1)}
              aria-label="Previous demo step"
              className="w-9 h-9 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] flex items-center justify-center hover:bg-[#F4F5F6] dark:hover:bg-white/5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => goToStep(stepIndex + 1)}
              aria-label="Next demo step"
              className="w-9 h-9 rounded-lg border border-[#DCE0E4] dark:border-[#2C3835] flex items-center justify-center hover:bg-[#F4F5F6] dark:hover:bg-white/5 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close live demo"
              className="w-9 h-9 rounded-lg text-[#66707A] dark:text-[#98A6A2] hover:bg-[#F4F5F6] dark:hover:bg-white/5 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
