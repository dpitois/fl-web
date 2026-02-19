import type { Instrument } from '@types';

export class SnareSynth implements Instrument {
  private ctx: AudioContext;
  private noiseBuffer: AudioBuffer;
  private noiseFilter: BiquadFilterNode;
  private noiseGain: GainNode;
  private oscGain: GainNode;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.noiseBuffer = this.createNoiseBuffer();
    
    this.noiseFilter = this.ctx.createBiquadFilter();
    this.noiseFilter.type = 'highpass';
    this.noiseFilter.frequency.value = 1000;

    this.noiseGain = this.ctx.createGain();
    this.noiseGain.gain.value = 0;
    this.oscGain = this.ctx.createGain();
    this.oscGain.gain.value = 0;

    this.outBus = this.ctx.createGain();

    // Connexions statiques permanentes
    this.noiseGain.connect(this.noiseFilter);
    this.noiseFilter.connect(this.outBus);
    this.oscGain.connect(this.outBus);
    this.outBus.connect(destination); // Connecté dès le départ
  }

  private createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, _duration?: number) {
    // Noise component
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.connect(this.noiseGain);

    this.noiseGain.gain.cancelScheduledValues(time);
    this.noiseGain.gain.setValueAtTime(0, time);
    this.noiseGain.gain.linearRampToValueAtTime(volume * 0.5, time + 0.005);
    this.noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);

    // Tone component
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    const freq = 180 * Math.pow(2, pitch / 12);
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.1);
    osc.connect(this.oscGain);

    this.oscGain.gain.cancelScheduledValues(time);
    this.oscGain.gain.setValueAtTime(0, time);
    this.oscGain.gain.linearRampToValueAtTime(volume * 0.7, time + 0.005);
    this.oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);

    noise.start(time);
    noise.stop(time + 0.2);
    osc.start(time);
    osc.stop(time + 0.2);
  }
}
