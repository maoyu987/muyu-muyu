import type { MaterialId } from "../domain/types";

export interface AudioEngine {
  start(): void;
  strike(material: MaterialId, comboLevel: number): void;
  setMuted(muted: boolean): void;
}

const BASE_FREQUENCY: Record<MaterialId, number> = {
  wood: 164,
  bamboo: 235,
  stone: 105,
  metal: 310,
};

export class BrowserAudioEngine implements AudioEngine {
  private context: AudioContext | null = null;
  private muted = false;

  start(): void {
    if (this.context) {
      void this.context.resume();
      return;
    }
    const AudioContextClass =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return;
    this.context = new AudioContextClass();
    void this.context.resume();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  strike(material: MaterialId, comboLevel: number): void {
    if (this.muted || !this.context) return;
    const context = this.context;
    const now = context.currentTime;
    const base = BASE_FREQUENCY[material] * (1 + comboLevel * 0.012);
    const duration = material === "stone" ? 0.16 : 0.11;

    const oscillator = context.createOscillator();
    const oscillatorGain = context.createGain();
    oscillator.type = material === "metal" ? "sine" : "triangle";
    oscillator.frequency.setValueAtTime(base, now);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(55, base * 0.72),
      now + duration,
    );
    oscillatorGain.gain.setValueAtTime(0.0001, now);
    oscillatorGain.gain.exponentialRampToValueAtTime(0.16, now + 0.006);
    oscillatorGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(oscillatorGain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);

    const noise = context.createBufferSource();
    const noiseBuffer = context.createBuffer(1, context.sampleRate * 0.04, context.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0);
    for (let index = 0; index < noiseData.length; index += 1) {
      noiseData[index] = (Math.random() * 2 - 1) * (1 - index / noiseData.length);
    }
    const filter = context.createBiquadFilter();
    const noiseGain = context.createGain();
    filter.type = "bandpass";
    filter.frequency.value = material === "stone" ? 180 : 620;
    filter.Q.value = 0.8;
    noiseGain.gain.setValueAtTime(material === "stone" ? 0.08 : 0.04, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    noise.buffer = noiseBuffer;
    noise.connect(filter).connect(noiseGain).connect(context.destination);
    noise.start(now);
  }
}
