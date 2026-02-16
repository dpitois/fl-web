import type { Instrument } from '@types';

export class KickSynth implements Instrument {
  private ctx: AudioContext;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.outBus = this.ctx.createGain();
    this.outBus.connect(destination);
  }

  trigger(time: number, volume: number = 1) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);

    osc.connect(gain);
    gain.connect(this.outBus);

    osc.start(time);
    osc.stop(time + 0.5);
  }
}
