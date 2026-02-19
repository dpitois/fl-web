import type { Instrument } from '@types';

export class KickSynth implements Instrument {
  private ctx: AudioContext;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.outBus = this.ctx.createGain();
    this.outBus.connect(destination);
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, _duration?: number) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // Base frequency shifted by semitones
    const freq = 150 * Math.pow(2, pitch / 12);
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);

    osc.connect(gain);
    gain.connect(this.outBus);

    osc.start(time);
    osc.stop(time + 0.5);
  }
}
