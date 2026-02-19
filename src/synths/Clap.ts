import type { Instrument } from '@types';

export class ClapSynth implements Instrument {
  private ctx: AudioContext;
  private noiseBuffer: AudioBuffer;
  private noiseFilter: BiquadFilterNode;
  private outBus: GainNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.noiseBuffer = this.createNoiseBuffer();
    
    this.noiseFilter = this.ctx.createBiquadFilter();
    this.noiseFilter.type = 'bandpass';
    this.noiseFilter.frequency.value = 1000;
    this.noiseFilter.Q.value = 0.8;

    this.outBus = this.ctx.createGain();
    this.noiseFilter.connect(this.outBus);
    this.outBus.connect(destination);
  }

  private createNoiseBuffer() {
    const bufferSize = this.ctx.sampleRate * 0.5;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, _duration?: number) {
    const burstCount = 3;
    const burstGap = 0.015;

    // Adjust frequency based on pitch (claps aren't usually pitched but why not)
    const freq = 1000 * Math.pow(2, pitch / 12);
    this.noiseFilter.frequency.setValueAtTime(freq, time);

    for (let i = 0; i < burstCount; i++) {
      const burstTime = time + i * burstGap;
      this.playBurst(burstTime, 0.01, volume * 0.7);
    }

    // Final longer decay
    const finalDecayTime = time + burstCount * burstGap;
    this.playBurst(finalDecayTime, 0.25, volume, true);
  }

  private playBurst(time: number, duration: number, volume: number, isFinal: boolean = false) {
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    
    const gain = this.ctx.createGain();
    noise.connect(gain);
    gain.connect(this.noiseFilter);

    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.002);
    if (isFinal) {
      gain.gain.exponentialRampToValueAtTime(0.01, time + duration);
    } else {
      gain.gain.linearRampToValueAtTime(0, time + duration);
    }

    noise.start(time);
    noise.stop(time + duration + 0.1);
  }
}
