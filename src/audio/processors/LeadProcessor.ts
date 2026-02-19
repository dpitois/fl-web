/**
 * Lead Worklet Processor
 * Runs in the real-time audio thread (high priority).
 * Calculates raw PCM samples at 44.1kHz / 48kHz.
 */

// @ts-ignore
class LeadProcessor extends AudioWorkletProcessor {
  private voices: any[] = [];

  constructor() {
    super();
    
    for (let i = 0; i < 8; i++) {
      this.voices.push({
        active: false,
        phase: 0,
        freq: 440,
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
    voice.freq = 130.81 * Math.pow(2, payload.pitch / 12);
    voice.targetGain = payload.volume * 0.3;
    voice.duration = payload.duration;
    // @ts-ignore
    voice.startTime = currentTime;
    voice.phase = 0;
    voice.gain = 0; // Reset gain for new trigger
  }

  private stopAll() {
    this.voices.forEach(v => {
      v.active = false;
      v.targetGain = 0;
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

        // Sawtooth
        sample += (voice.phase * 2 - 1) * voice.gain;
        voice.phase += voice.freq / sr;
        if (voice.phase > 1) voice.phase -= 1;

        // Simple ADSR
        const age = now - voice.startTime;
        if (age < 0.005) {
          voice.gain += (voice.targetGain - voice.gain) * 0.2; // Fast attack
        } else if (age > voice.duration) {
          voice.gain *= 0.98; // Release
          if (voice.gain < 0.001) {
            voice.gain = 0;
            voice.active = false;
          }
        } else {
          voice.gain = voice.targetGain;
        }
      }

      output[i] = sample;
    }

    return true;
  }
}

// @ts-ignore
registerProcessor('lead-processor', LeadProcessor);
