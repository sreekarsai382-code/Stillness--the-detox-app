import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type BreathPhase = 'idle' | 'prepare' | 'inhale' | 'hold' | 'exhale' | 'complete';
export type BreathCycleLimit = 3 | 4 | 5;
export type BreathTempo = 'standard' | 'gentle';

interface PhaseDurations {
  prepare: number;
  inhale: number;
  hold: number;
  exhale: number;
}

const TEMPO_DURATIONS: Record<BreathTempo, PhaseDurations> = {
  standard: {
    prepare: 2.5,
    inhale: 4,
    hold: 7,
    exhale: 8,
  },
  gentle: {
    prepare: 2.0,
    inhale: 3,
    hold: 5.25,
    exhale: 6,
  },
};

export const PHASE_COUNTS: Record<'inhale' | 'hold' | 'exhale', number> = {
  inhale: 4,
  hold: 7,
  exhale: 8,
};

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

export interface UseBreathing478Options {
  initialCycles?: BreathCycleLimit;
  initialTempo?: BreathTempo;
  skipPrepare?: boolean;
  onComplete?: (summary: { cycles: BreathCycleLimit; totalSeconds: number; tempo: BreathTempo }) => void;
}

export function useBreathing478(options: UseBreathing478Options = {}) {
  const {
    initialCycles = 4,
    initialTempo = 'standard',
    skipPrepare = false,
    onComplete,
  } = options;

  const [cycleLimit, setCycleLimitState] = useState<BreathCycleLimit>(initialCycles);
  const [tempo, setTempoState] = useState<BreathTempo>(initialTempo);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const durations = TEMPO_DURATIONS[tempo];
  const prepareMs = skipPrepare ? 0 : durations.prepare * 1000;
  const inhaleMs = durations.inhale * 1000;
  const holdMs = durations.hold * 1000;
  const exhaleMs = durations.exhale * 1000;
  const cycleMs = inhaleMs + holdMs + exhaleMs;
  const totalMs = prepareMs + cycleLimit * cycleMs;

  useEffect(() => {
    if (!isRunning) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = Math.min(100, now - lastFrameRef.current);
      lastFrameRef.current = now;

      setElapsedMs((prev) => {
        const next = prev + delta;
        if (next >= totalMs) {
          setIsRunning(false);
          setIsComplete(true);
          if (onCompleteRef.current) {
            onCompleteRef.current({
              cycles: cycleLimit,
              totalSeconds: Math.round(totalMs / 1000),
              tempo,
            });
          }
          return totalMs;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastFrameRef.current = null;
    };
  }, [isRunning, totalMs, cycleLimit, tempo]);

  const start = useCallback(() => {
    if (isComplete) {
      setElapsedMs(0);
      setIsComplete(false);
    }
    setIsRunning(true);
  }, [isComplete]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const toggle = useCallback(() => {
    if (isRunning) pause();
    else start();
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsComplete(false);
    setElapsedMs(0);
  }, []);

  const setCycleLimit = useCallback((next: BreathCycleLimit) => {
    setIsRunning(false);
    setIsComplete(false);
    setElapsedMs(0);
    setCycleLimitState(next);
  }, []);

  const setTempo = useCallback((next: BreathTempo) => {
    setIsRunning(false);
    setIsComplete(false);
    setElapsedMs(0);
    setTempoState(next);
  }, []);

  const snapshot = useMemo(() => {
    const restScale = prefersReducedMotion ? 0.92 : 0.68;
    const peakScale = prefersReducedMotion ? 1.0 : 1.06;

    if (isComplete) {
      return {
        phase: 'complete' as BreathPhase,
        phaseLabel: 'Rest',
        phaseCue: 'Let your breath return to its natural rhythm',
        phaseProgress: 1,
        cycleProgress: 1,
        breathFill: 0,
        holdProgress: 0,
        displayCount: 0,
        phaseCountTotal: 0,
        cycleIndex: cycleLimit,
        completedCycles: cycleLimit,
        circleScale: prefersReducedMotion ? 0.96 : 0.78,
        overallProgress: 1,
        isPaused: false,
      };
    }

    if (elapsedMs === 0 && !isRunning) {
      return {
        phase: 'idle' as BreathPhase,
        phaseLabel: 'Ready',
        phaseCue: 'Rest your tongue behind your upper front teeth',
        phaseProgress: 0,
        cycleProgress: 0,
        breathFill: 0,
        holdProgress: 0,
        displayCount: 4,
        phaseCountTotal: 4,
        cycleIndex: 1,
        completedCycles: 0,
        circleScale: restScale,
        overallProgress: 0,
        isPaused: false,
      };
    }

    if (prepareMs > 0 && elapsedMs < prepareMs) {
      const p = elapsedMs / prepareMs;
      return {
        phase: 'prepare' as BreathPhase,
        phaseLabel: 'Prepare',
        phaseCue: 'Empty your lungs softly through your mouth',
        phaseProgress: p,
        cycleProgress: 0,
        breathFill: 0,
        holdProgress: 0,
        displayCount: Math.max(1, Math.ceil((1 - p) * 2)),
        phaseCountTotal: 2,
        cycleIndex: 1,
        completedCycles: 0,
        circleScale: restScale,
        overallProgress: elapsedMs / totalMs,
        isPaused: !isRunning,
      };
    }

    const activeElapsed = Math.max(0, elapsedMs - prepareMs);
    const rawCycleIdx = Math.floor(activeElapsed / cycleMs);
    const cycleIndex = Math.min(cycleLimit, rawCycleIdx + 1);
    const withinCycle = activeElapsed % cycleMs;
    const cycleProgress = Math.min(1, withinCycle / cycleMs);

    if (withinCycle < inhaleMs) {
      const p = withinCycle / inhaleMs;
      const fill = easeInOutSine(p);
      return {
        phase: 'inhale' as BreathPhase,
        phaseLabel: 'Inhale',
        phaseCue: 'Breathe in quietly through your nose',
        phaseProgress: p,
        cycleProgress,
        breathFill: fill,
        holdProgress: 0,
        displayCount: Math.min(4, Math.floor(p * 4) + 1),
        phaseCountTotal: 4,
        cycleIndex,
        completedCycles: Math.min(cycleLimit, rawCycleIdx),
        circleScale: restScale + (peakScale - restScale) * fill,
        overallProgress: elapsedMs / totalMs,
        isPaused: !isRunning,
      };
    }

    if (withinCycle < inhaleMs + holdMs) {
      const p = (withinCycle - inhaleMs) / holdMs;
      return {
        phase: 'hold' as BreathPhase,
        phaseLabel: 'Hold',
        phaseCue: 'Pause gently with soft shoulders',
        phaseProgress: p,
        cycleProgress,
        breathFill: 1,
        holdProgress: p,
        displayCount: Math.min(7, Math.floor(p * 7) + 1),
        phaseCountTotal: 7,
        cycleIndex,
        completedCycles: Math.min(cycleLimit, rawCycleIdx),
        circleScale: peakScale,
        overallProgress: elapsedMs / totalMs,
        isPaused: !isRunning,
      };
    }

    const p = Math.min(1, (withinCycle - inhaleMs - holdMs) / exhaleMs);
    const fill = 1 - easeInOutSine(p);
    return {
      phase: 'exhale' as BreathPhase,
      phaseLabel: 'Exhale',
      phaseCue: 'Slow exhale out through your mouth',
      phaseProgress: p,
      cycleProgress,
      breathFill: fill,
      holdProgress: 0,
      displayCount: Math.min(8, Math.floor(p * 8) + 1),
      phaseCountTotal: 8,
      cycleIndex,
      completedCycles: Math.min(cycleLimit, rawCycleIdx),
      circleScale: restScale + (peakScale - restScale) * fill,
      overallProgress: elapsedMs / totalMs,
      isPaused: !isRunning,
    };
  }, [
    isComplete,
    elapsedMs,
    isRunning,
    prepareMs,
    cycleMs,
    cycleLimit,
    inhaleMs,
    holdMs,
    exhaleMs,
    totalMs,
    prefersReducedMotion,
  ]);

  return {
    ...snapshot,
    cycleLimit,
    setCycleLimit,
    tempo,
    setTempo,
    durations,
    isRunning,
    isComplete,
    elapsedSeconds: Math.floor(elapsedMs / 1000),
    totalSeconds: Math.round(totalMs / 1000),
    start,
    pause,
    toggle,
    reset,
  };
}
