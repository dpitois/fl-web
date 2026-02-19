import type { Instrument } from '@types';

export class ClapSynth implements Instrument {
  private ctx: AudioContext;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.outBus = this.ctx.createGain();
    this.outBus.connect(destination);
  }

  trigger(time: number, volume: number = 1, _pitch: number = 0, _duration?: number) {
    const bufferSize = this.ctx.sampleRate * 0.3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 1;

    const mainGain = this.ctx.createGain();
    mainGain.connect(this.outBus);

    // Clap is multiple bursts
    [0, 0.01, 0.02, 0.04].forEach((burstTime, i) => {
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const gain = this.ctx.createGain();
      
      const v = volume * (i === 3 ? 0.5 : 0.2);
      gain.gain.setValueAtTime(v, time + burstTime);
      gain.gain.exponentialRampToValueAtTime(0.01, time + burstTime + (i === 3 ? 0.2 : 0.01));
      
      source.connect(filter);
      filter.connect(gain);
      gain.connect(mainGain);
      source.start(time + burstTime);
      source.stop(time + burstTime + 0.3);
    });
  }

  stop() {}
}
