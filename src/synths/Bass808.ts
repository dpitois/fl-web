import type { Instrument } from '@types';

export class Bass808Synth implements Instrument {
  private ctx: AudioContext;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.outBus = this.ctx.createGain();
    this.outBus.connect(destination);
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, duration: number = 0.5) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const baseFreq = 32.7 * Math.pow(2, pitch / 12);
    
    osc.frequency.setValueAtTime(baseFreq * 3, time);
    osc.frequency.exponentialRampToValueAtTime(baseFreq, time + 0.04);

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * 1.2, time + 0.005);
    gain.gain.setValueAtTime(volume * 0.8, time + duration);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration + 0.5);

    osc.connect(gain);
    gain.connect(this.outBus);

    osc.start(time);
    osc.stop(time + duration + 0.6);
  }
}
