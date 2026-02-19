import type { Instrument } from '@types';

export class HiHatSynth implements Instrument {
  private ctx: AudioContext;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.outBus = this.ctx.createGain();
    this.outBus.connect(destination);
  }

  trigger(time: number, volume: number = 1, _pitch: number = 0, _duration?: number) {
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume * 0.3, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.05);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.outBus);

    source.start(time);
    source.stop(time + 0.1);
  }

  stop() {}
}
