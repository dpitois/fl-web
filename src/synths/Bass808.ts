import type { Instrument } from '@types';

export class Bass808Synth implements Instrument {
  private ctx: AudioContext;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.outBus = this.ctx.createGain();
    this.outBus.connect(destination);
  }

  trigger(time: number, volume: number = 1, pitch: number = 0) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    
    // Base frequency (C1 is approx 32.7 Hz)
    const baseFreq = 32.7 * Math.pow(2, pitch / 12);
    
    // Initial pitch punch
    osc.frequency.setValueAtTime(baseFreq * 3, time);
    osc.frequency.exponentialRampToValueAtTime(baseFreq, time + 0.04);

    // Amplitude envelope
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * 1.2, time + 0.005);
    // Long sustain/decay for that 808 feel
    gain.gain.exponentialRampToValueAtTime(0.01, time + 1.5);

    osc.connect(gain);
    gain.connect(this.outBus);

    osc.start(time);
    osc.stop(time + 1.6);
  }
}
