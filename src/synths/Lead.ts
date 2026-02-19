import type { Instrument } from '@types';

export class LeadSynth implements Instrument {
  private ctx: AudioContext;
  private node: AudioWorkletNode | null = null;
  private destination: AudioNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.destination = destination;
    this.setupWorklet();
  }

  private async setupWorklet() {
    // The module should be already loaded by AudioEngine.ts
    // We just create the node here
    try {
      this.node = new AudioWorkletNode(this.ctx, 'lead-processor');
      this.node.connect(this.destination);
    } catch (e) {
      console.warn('Lead Worklet not ready yet, falling back to silent mode');
    }
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, duration: number = 0.1) {
    if (this.node) {
      this.node.port.postMessage({
        type: 'trigger',
        payload: { volume, pitch, duration, time }
      });
    }
  }

  stop() {
    if (this.node) {
      this.node.port.postMessage({ type: 'stop' });
    }
  }
}
