import { AmbientSound } from '../types/detox';

export type BreathAudioPhase = 'idle' | 'prepare' | 'inhale' | 'hold' | 'exhale' | 'complete';

interface StoppableNode {
  stop: (when?: number) => void;
  disconnect: () => void;
}

interface ActiveGraph {
  sound: AmbientSound;
  breathGain: GainNode;
  masterGain: GainNode;
  primaryFilter?: BiquadFilterNode;
  baseFilterFreq?: number;
  spanFilterFreq?: number;
  lfoGain?: GainNode;
  lfoDefaultDepth?: number;
  stopNodes: StoppableNode[];
  otherNodes: AudioNode[];
  cleanupTimer: number | null;
}

class CalmAudioEngine {
  private ctx: AudioContext | null = null;
  private active: ActiveGraph | null = null;
  private current: AmbientSound = 'silence';

  getCurrent(): AmbientSound {
    return this.active ? this.current : 'silence';
  }

  private fadeOutGraph(graph: ActiveGraph, fadeMs = 450) {
    try {
      const ctx = this.ctx;
      if (ctx) {
        const now = ctx.currentTime;
        const fadeSec = Math.max(0.08, fadeMs / 1000);
        graph.masterGain.gain.cancelScheduledValues(now);
        const currentVal = Math.max(0.0001, graph.masterGain.gain.value || 0.05);
        graph.masterGain.gain.setValueAtTime(currentVal, now);
        graph.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      }

      if (graph.cleanupTimer !== null) {
        window.clearTimeout(graph.cleanupTimer);
      }
      graph.cleanupTimer = window.setTimeout(() => {
        for (const node of graph.stopNodes) {
          try {
            node.stop();
          } catch {
            // already stopped
          }
          try {
            node.disconnect();
          } catch {
            // already disconnected
          }
        }
        for (const node of graph.otherNodes) {
          try {
            node.disconnect();
          } catch {
            // ignore
          }
        }
      }, fadeMs + 60);
    } catch {
      // ignore teardown errors
    }
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number, scale: number): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= scale;
    }
    return buffer;
  }

  play(sound: AmbientSound) {
    if (sound === this.current && this.active) return;

    if (this.active) {
      const prev = this.active;
      this.active = null;
      this.fadeOutGraph(prev, 380);
    }

    if (sound === 'silence') {
      this.current = 'silence';
      return;
    }

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }

      const ctx = this.ctx;
      const now = ctx.currentTime;

      const breathGain = ctx.createGain();
      breathGain.gain.setValueAtTime(1.0, now);

      const masterGain = ctx.createGain();
      const targetGain =
        sound === 'rain'
          ? 0.16
          : sound === 'forest'
          ? 0.21
          : sound === 'delta'
          ? 0.17
          : 0.2;

      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.exponentialRampToValueAtTime(targetGain, now + 0.65);

      breathGain.connect(masterGain);
      masterGain.connect(ctx.destination);

      const stopNodes: StoppableNode[] = [];
      const otherNodes: AudioNode[] = [breathGain, masterGain];
      let primaryFilter: BiquadFilterNode | undefined;
      let baseFilterFreq: number | undefined;
      let spanFilterFreq: number | undefined;
      let lfoGain: GainNode | undefined;
      let lfoDefaultDepth: number | undefined;

      if (sound === 'rain' || sound === 'brown') {
        const buffer = this.createNoiseBuffer(ctx, 3, sound === 'rain' ? 2.8 : 3.2);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;

        const filter = ctx.createBiquadFilter();
        if (sound === 'rain') {
          filter.type = 'bandpass';
          filter.frequency.value = 950;
          filter.Q.value = 0.65;
          primaryFilter = filter;
          baseFilterFreq = 720;
          spanFilterFreq = 460;
        } else {
          filter.type = 'lowpass';
          filter.frequency.value = 260;
        }

        src.connect(filter);
        filter.connect(breathGain);
        src.start(now);

        stopNodes.push(src);
        otherNodes.push(filter);
      } else if (sound === 'forest') {
        const buffer = this.createNoiseBuffer(ctx, 4, 3.0);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.loop = true;

        const warmth = ctx.createBiquadFilter();
        warmth.type = 'lowpass';
        warmth.frequency.value = 540;

        const breezeFilter = ctx.createBiquadFilter();
        breezeFilter.type = 'bandpass';
        breezeFilter.frequency.value = 340;
        breezeFilter.Q.value = 0.7;

        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.09; // ~11s gentle breeze swell

        const modGain = ctx.createGain();
        modGain.gain.value = 140;

        lfo.connect(modGain);
        modGain.connect(breezeFilter.frequency);

        src.connect(warmth);
        warmth.connect(breezeFilter);
        breezeFilter.connect(breathGain);

        src.start(now);
        lfo.start(now);

        primaryFilter = breezeFilter;
        baseFilterFreq = 260;
        spanFilterFreq = 220;
        lfoGain = modGain;
        lfoDefaultDepth = 140;

        stopNodes.push(src, lfo);
        otherNodes.push(warmth, breezeFilter, modGain);
      } else if (sound === 'delta') {
        // Stereo 2.5 Hz binaural delta waves (180 Hz L / 182.5 Hz R) + soft warm air bed
        const merger = ctx.createChannelMerger(2);

        const oscLeft = ctx.createOscillator();
        oscLeft.type = 'sine';
        oscLeft.frequency.value = 180;

        const oscRight = ctx.createOscillator();
        oscRight.type = 'sine';
        oscRight.frequency.value = 182.5;

        const leftGain = ctx.createGain();
        leftGain.gain.value = 0.28;

        const rightGain = ctx.createGain();
        rightGain.gain.value = 0.28;

        oscLeft.connect(leftGain);
        leftGain.connect(merger, 0, 0);

        oscRight.connect(rightGain);
        rightGain.connect(merger, 0, 1);

        merger.connect(breathGain);

        const airBuffer = this.createNoiseBuffer(ctx, 3, 2.2);
        const airSrc = ctx.createBufferSource();
        airSrc.buffer = airBuffer;
        airSrc.loop = true;

        const airFilter = ctx.createBiquadFilter();
        airFilter.type = 'lowpass';
        airFilter.frequency.value = 210;

        const airGain = ctx.createGain();
        airGain.gain.value = 0.22;

        airSrc.connect(airFilter);
        airFilter.connect(airGain);
        airGain.connect(breathGain);

        oscLeft.start(now);
        oscRight.start(now);
        airSrc.start(now);

        primaryFilter = airFilter;
        baseFilterFreq = 170;
        spanFilterFreq = 90;

        stopNodes.push(oscLeft, oscRight, airSrc);
        otherNodes.push(merger, leftGain, rightGain, airFilter, airGain);
      }

      this.active = {
        sound,
        breathGain,
        masterGain,
        primaryFilter,
        baseFilterFreq,
        spanFilterFreq,
        lfoGain,
        lfoDefaultDepth,
        stopNodes,
        otherNodes,
        cleanupTimer: null,
      };
      this.current = sound;
    } catch {
      // Gracefully stay silent if browser blocks audio
    }
  }

  /**
   * Synchronizes the active ambient sound envelope smoothly with 4-7-8 breath phases:
   * - Swells on inhale (0.40 -> 1.00)
   * - Stays calm & completely steady at peak (1.00) during the 7-second hold
   * - Softens slowly on exhale (1.00 -> 0.36)
   */
  setBreathSync(params: { synced: boolean; phase: BreathAudioPhase; fill: number }) {
    const graph = this.active;
    const ctx = this.ctx;
    if (!graph || !ctx) return;

    try {
      const now = ctx.currentTime;
      const clampedFill = Math.max(0, Math.min(1, params.fill));

      if (!params.synced) {
        graph.breathGain.gain.setTargetAtTime(1.0, now, 0.08);
        if (graph.lfoGain && graph.lfoDefaultDepth !== undefined) {
          graph.lfoGain.gain.setTargetAtTime(graph.lfoDefaultDepth, now, 0.12);
        }
        return;
      }

      let targetGain = 0.55;
      let filterDepth = 0.35;
      let lfoScale = 0.65;

      switch (params.phase) {
        case 'idle':
          targetGain = 0.55;
          filterDepth = 0.35;
          lfoScale = 0.7;
          break;
        case 'prepare':
          targetGain = 0.42;
          filterDepth = 0.15;
          lfoScale = 0.45;
          break;
        case 'inhale':
          targetGain = 0.4 + 0.6 * clampedFill;
          filterDepth = clampedFill;
          lfoScale = 0.45;
          break;
        case 'hold':
          // Calm and steady at full breath without pulsing
          targetGain = 1.0;
          filterDepth = 1.0;
          lfoScale = 0.08;
          break;
        case 'exhale':
          targetGain = 0.36 + 0.64 * clampedFill;
          filterDepth = clampedFill;
          lfoScale = 0.35;
          break;
        case 'complete':
          targetGain = 0.32;
          filterDepth = 0.1;
          lfoScale = 0.25;
          break;
      }

      graph.breathGain.gain.setTargetAtTime(targetGain, now, 0.06);

      if (
        graph.primaryFilter &&
        graph.baseFilterFreq !== undefined &&
        graph.spanFilterFreq !== undefined
      ) {
        const nextFreq = graph.baseFilterFreq + graph.spanFilterFreq * filterDepth;
        graph.primaryFilter.frequency.setTargetAtTime(nextFreq, now, 0.08);
      }

      if (graph.lfoGain && graph.lfoDefaultDepth !== undefined) {
        graph.lfoGain.gain.setTargetAtTime(graph.lfoDefaultDepth * lfoScale, now, 0.14);
      }
    } catch {
      // ignore modulation errors
    }
  }

  stop(fadeMs = 450) {
    if (this.active) {
      const prev = this.active;
      this.active = null;
      this.fadeOutGraph(prev, fadeMs);
    }
    this.current = 'silence';
  }
}

export const calmAudio = new CalmAudioEngine();
