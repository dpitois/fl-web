import type { Instrument } from '@types';

export class HiHatSynth implements Instrument {
  private ctx: AudioContext;
  private noiseBuffer: AudioBuffer;
  private filter: BiquadFilterNode;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.noiseBuffer = this.createNoiseBuffer();
    
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'highpass';
    this.filter.frequency.value = 7000;

    this.outBus = this.ctx.createGain();
    this.filter.connect(this.outBus);
    this.outBus.connect(destination);
  }

  private createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, _duration?: number) {
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * 0.3, time + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);

    // Shift filter freq based on pitch
    this.filter.frequency.setValueAtTime(7000 * Math.pow(2, pitch / 12), time);

    noise.connect(gain);
    gain.connect(this.filter);

    noise.start(time);
    noise.stop(time + 0.05);
  }
}
