import type { Instrument } from '@types';

interface Bass808Voice {
  osc: OscillatorNode;
  gain: GainNode;
}

export class Bass808Synth implements Instrument {
  private ctx: AudioContext;
  private outBus: GainNode;
  private pool: Bass808Voice[] = [];
  private poolSize = 8;
  private nextVoice = 0;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.outBus = this.ctx.createGain();
    this.outBus.connect(destination);

    for (let i = 0; i < this.poolSize; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.start();
      gain.gain.value = 0;

      osc.connect(gain);
      gain.connect(this.outBus);

      this.pool.push({ osc, gain });
    }
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, duration: number = 0.5) {
    const voice = this.pool[this.nextVoice];
    this.nextVoice = (this.nextVoice + 1) % this.poolSize;

    const baseFreq = 32.7 * Math.pow(2, pitch / 12);
    
    voice.osc.frequency.cancelScheduledValues(time);
    voice.gain.gain.cancelScheduledValues(time);

    // Pitch sweep
    voice.osc.frequency.setValueAtTime(baseFreq * 3, time);
    voice.osc.frequency.exponentialRampToValueAtTime(baseFreq, time + 0.04);

    // Volume envelope
    voice.gain.gain.setValueAtTime(0, time);
    voice.gain.gain.linearRampToValueAtTime(volume * 1.2, time + 0.005);
    voice.gain.gain.setValueAtTime(volume * 0.8, time + duration);
    voice.gain.gain.exponentialRampToValueAtTime(0.001, time + duration + 0.5);
  }

  stop() {
    this.pool.forEach(voice => {
      voice.gain.gain.cancelScheduledValues(this.ctx.currentTime);
      voice.gain.gain.setValueAtTime(0, this.ctx.currentTime);
    });
  }
}
