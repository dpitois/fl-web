/**
 * Bass808 Worklet Processor
 */

// @ts-ignore
class Bass808Processor extends AudioWorkletProcessor {
  private voices: any[] = [];

  constructor() {
    super();
    for (let i = 0; i < 8; i++) {
      this.voices.push({
        active: false,
        phase: 0,
        freq: 0,
        baseFreq: 0,
        gain: 0,
        targetGain: 0,
        startTime: 0,
        duration: 0
      });
    }

    // @ts-ignore
    this.port.onmessage = (e: any) => {
      if (e.data.type === 'trigger') {
        this.triggerVoice(e.data.payload);
      } else if (e.data.type === 'stop') {
        this.stopAll();
      }
    };
  }

  private triggerVoice(payload: any) {
    let voice = this.voices.find(v => !v.active);
    if (!voice) voice = this.voices[0];

    voice.active = true;
    voice.baseFreq = 32.7 * Math.pow(2, payload.pitch / 12); // C1 base
    voice.targetGain = payload.volume * 1.2;
    voice.duration = payload.duration;
    // @ts-ignore
    voice.startTime = currentTime;
    voice.phase = 0;
    voice.gain = 0;
  }

  private stopAll() {
    this.voices.forEach(v => {
      v.active = false;
      v.gain = 0;
    });
  }

  process(_inputs: any, outputs: any) {
    const output = outputs[0][0];
    if (!output) return true;

    // @ts-ignore
    const sr = sampleRate;

    for (let i = 0; i < output.length; i++) {
      let sample = 0;
      // @ts-ignore
      const now = currentTime + (i / sr);

      for (const voice of this.voices) {
        if (!voice.active) continue;

        const age = now - voice.startTime;
        
        // 1. Pitch Sweep (Fast drop from punchFreq to baseFreq)
        const punchFreq = voice.baseFreq * 3;
        const currentFreq = age < 0.04 
          ? punchFreq * Math.pow(voice.baseFreq / punchFreq, age / 0.04)
          : voice.baseFreq;

        // 2. Sine Wave
        sample += Math.sin(voice.phase * 2 * Math.PI) * voice.gain;
        voice.phase += currentFreq / sr;
        if (voice.phase > 1) voice.phase -= 1;

        // 3. Amplitude Envelope
        if (age < 0.005) {
          voice.gain += (voice.targetGain - voice.gain) * 0.2; // Attack
        } else if (age > voice.duration) {
          voice.gain *= 0.99; // Smooth long release for sub bass
          if (voice.gain < 0.001) voice.active = false;
        } else {
          // Sustaining but decaying slightly
          voice.gain *= 0.9999;
        }
      }

      output[i] = sample;
    }

    return true;
  }
}

// @ts-ignore
registerProcessor('bass808-processor', Bass808Processor);
