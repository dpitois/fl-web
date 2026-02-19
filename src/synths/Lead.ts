import type { Instrument } from '@types';

interface LeadVoice {
  osc: OscillatorNode;
  filter: BiquadFilterNode;
  gain: GainNode;
  lastUsed: number;
}

export class LeadSynth implements Instrument {
  private ctx: AudioContext;
  private outBus: GainNode;
  private pool: LeadVoice[] = [];
  private poolSize = 16;
  private nextVoice = 0;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.outBus = this.ctx.createGain();
    this.outBus.connect(destination);

    // Pre-allocate voices
    for (let i = 0; i < this.poolSize; i++) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.start(); // Run forever

      filter.type = 'lowpass';
      filter.Q.value = 5;

      gain.gain.value = 0; // Silent by default

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.outBus);

      this.pool.push({ osc, filter, gain, lastUsed: 0 });
    }
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, duration: number = 0.1) {
    // Round-robin voice selection
    const voice = this.pool[this.nextVoice];
    this.nextVoice = (this.nextVoice + 1) % this.poolSize;

    const baseFreq = 130.81 * Math.pow(2, pitch / 12);

    // Cancel any pending values to avoid clicks/glitches
    voice.osc.frequency.cancelScheduledValues(time);
    voice.filter.frequency.cancelScheduledValues(time);
    voice.gain.gain.cancelScheduledValues(time);

    // Set parameters
    voice.osc.frequency.setValueAtTime(baseFreq, time);

    voice.filter.frequency.setValueAtTime(4000, time);
    voice.filter.frequency.exponentialRampToValueAtTime(1000, time + duration);

    voice.gain.gain.setValueAtTime(0, time);
    voice.gain.gain.linearRampToValueAtTime(volume * 0.2, time + 0.01);
    voice.gain.gain.setValueAtTime(volume * 0.2, time + duration - 0.01);
    voice.gain.gain.exponentialRampToValueAtTime(0.001, time + duration + 0.1);
  }

  stop() {
    this.pool.forEach(voice => {
      voice.gain.gain.cancelScheduledValues(this.ctx.currentTime);
      voice.gain.gain.setValueAtTime(0, this.ctx.currentTime);
    });
  }
}
