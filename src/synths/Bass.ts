import type { Instrument } from '@types';

export class BassSynth implements Instrument {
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

    osc.type = 'triangle';
    const baseFreq = 55 * Math.pow(2, pitch / 12);
    osc.frequency.setValueAtTime(baseFreq, time);

    gain.gain.setValueAtTime(volume * 0.5, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.4);

    osc.connect(gain);
    gain.connect(this.outBus);

    osc.start(time);
    osc.stop(time + 0.4);
  }

  stop() {}
}
