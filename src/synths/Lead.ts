import type { Instrument } from '@types';

export class LeadSynth implements Instrument {
  private ctx: AudioContext;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.outBus = this.ctx.createGain();
    this.outBus.connect(destination);
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, duration: number = 0.1) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    const baseFreq = 130.81 * Math.pow(2, pitch / 12);
    osc.frequency.setValueAtTime(baseFreq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(4000, time);
    filter.frequency.exponentialRampToValueAtTime(1000, time + duration);
    filter.Q.setValueAtTime(5, time);

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * 0.2, time + 0.01);
    gain.gain.setValueAtTime(volume * 0.2, time + duration - 0.01);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration + 0.1);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.outBus);

    osc.start(time);
    osc.stop(time + duration + 0.2);
  }
}
