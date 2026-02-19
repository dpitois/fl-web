import type { Instrument } from '@types';

export class Bass808Synth implements Instrument {
  private ctx: AudioContext;
  private node: AudioWorkletNode | null = null;
  private destination: AudioNode;

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.destination = destination;
    this.setupWorklet();
  }

  private async setupWorklet() {
    try {
      this.node = new AudioWorkletNode(this.ctx, 'bass808-processor');
      this.node.connect(this.destination);
    } catch (e) {
      console.warn('Bass808 Worklet not ready yet');
    }
  }

  trigger(time: number, volume: number = 1, pitch: number = 0, duration: number = 0.5) {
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
