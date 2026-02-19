import { AUDIO_SETTINGS } from '@constants';
import { KickSynth, SnareSynth, HiHatSynth, BassSynth, ClapSynth, Bass808Synth, LeadSynth } from '@synths';
import type { SequencerState, Instrument } from '@types';

/**
 * Orchestrates the Web Audio API graph and schedules notes.
 * Uses a Web Worker for rhythmic precision and Audio Worklets for synthesis.
 */
export class AudioEngine {
  private ctx: AudioContext;
  private nextNoteTime: number = 0;
  /** Background worker handling the 25ms tick pulses */
  private worker: Worker;
  private state: SequencerState;
  public onStepChange?: (step: number) => void;

  private noteQueue: { step: number; time: number }[] = [];

  /** Hardware-like audio chains (Instrument -> Filter -> Distortion) */
  private trackChains: {
    instrument: Instrument;
    filter: BiquadFilterNode;
    distortion: WaveShaperNode;
  }[] = [];
  
  private masterGain: GainNode;

  constructor(state: SequencerState) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioContextClass();
    this.state = state;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.state.masterVolume;
    this.masterGain.connect(this.ctx.destination);

    // Initialize Timer Worker
    this.worker = new Worker(new URL('./workers/timer.worker.ts', import.meta.url), { type: 'module' });
    this.worker.onmessage = (e) => {
      if (e.data === 'tick') {
        this.scheduler();
      }
    };
    this.worker.postMessage({ interval: AUDIO_SETTINGS.lookahead });

    // rebuildAudioGraph will be called manually after Worklets init
  }

  public async initWorklets() {
    try {
      await Promise.all([
        this.ctx.audioWorklet.addModule(new URL('./audio/processors/LeadProcessor.ts', import.meta.url)),
        this.ctx.audioWorklet.addModule(new URL('./audio/processors/Bass808Processor.ts', import.meta.url))
      ]);
      console.log('Audio Worklets loaded successfully');
    } catch (e) {
      console.error('Failed to load Audio Worklets', e);
    }
  }

  public rebuildAudioGraph() {
    this.trackChains.forEach(chain => {
        chain.filter.disconnect();
        chain.distortion.disconnect();
    });
    this.trackChains = [];

    // On utilise les pistes du premier pattern comme structure de référence
    const tracks = this.state.patterns[0].tracks;

    tracks.forEach((track) => {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 20000;
      filter.Q.value = 8;
      filter.connect(this.masterGain);

      const distortion = this.ctx.createWaveShaper();
      distortion.oversample = '4x';
      distortion.connect(filter);

      let instrument: Instrument;
      switch (track.type) {
        case 'snare':   instrument = new SnareSynth(this.ctx, distortion); break;
        case 'hihat':   instrument = new HiHatSynth(this.ctx, distortion); break;
        case 'bass':    instrument = new BassSynth(this.ctx, distortion); break;
        case 'clap':    instrument = new ClapSynth(this.ctx, distortion); break;
        case 'bass808': instrument = new Bass808Synth(this.ctx, distortion); break;
        case 'lead':    instrument = new LeadSynth(this.ctx, distortion); break;
        default:        instrument = new KickSynth(this.ctx, distortion); break;
      }

      this.trackChains.push({ instrument, filter, distortion });
    });
  }

  private makeDistortionCurve(amount: number) {
    const k = amount * 100;
    const n_samples = 44100;
    const curve = new Float32Array(n_samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < n_samples; ++i) {
      const x = (i * 2) / n_samples - 1;
      curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  public async start() {
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.state.isPlaying = true;
    this.nextNoteTime = this.ctx.currentTime;
    this.noteQueue = [];
    this._schedulerStep = this.state.currentStep;
    this.worker.postMessage('start');
    this.requestUpdate();
  }

  public stop() {
    this.state.isPlaying = false;
    this.worker.postMessage('stop');
    this.noteQueue = [];
    // Silence all instruments
    this.trackChains.forEach(chain => chain.instrument.stop());
  }

  private requestUpdate() {
    if (!this.state.isPlaying) return;
    
    this.updateVisualStep();
    requestAnimationFrame(() => this.requestUpdate());
  }

  private updateVisualStep() {
    const currentTime = this.ctx.currentTime;
    
    while (this.noteQueue.length > 0 && this.noteQueue[0].time <= currentTime) {
      const event = this.noteQueue.shift();
      if (event) {
        this.state.currentStep = event.step;
        if (this.onStepChange) {
          this.onStepChange(this.state.currentStep);
        }
      }
    }
  }

  private nextNote() {
    const secondsPerBeat = 60.0 / this.state.bpm;
    const secondsPerStep = secondsPerBeat / 4;
    
    // On planifie l'étape que l'on vient de scheduler dans la file d'attente visuelle
    this.noteQueue.push({ step: this._schedulerStep, time: this.nextNoteTime });

    this.nextNoteTime += secondsPerStep;
    this._internalNextStep();
  }

  private _internalNextStep() {
    // Cette étape est utilisée uniquement par le scheduler pour savoir quoi planifier ensuite
    const nextStep = (this._schedulerStep + 1) % 16;
    
    // Song Mode Transition
    if (nextStep === 0 && this.state.isPlaylistMode && this.state.playlist.length > 0) {
        this.state.playlistPointer = (this.state.playlistPointer + 1) % this.state.playlist.length;
        this.state.currentPatternIndex = this.state.playlist[this.state.playlistPointer];
        // Trigger UI rebuild on next visual update or immediately if we want
        if (this.onPatternChange) this.onPatternChange();
    }

    this._schedulerStep = nextStep;
  }

  private _schedulerStep: number = 0;
  public onPatternChange?: () => void;

  private scheduleNote(step: number, time: number) {
    this.masterGain.gain.setTargetAtTime(this.state.masterVolume, time, 0.02);

    const currentPattern = this.state.patterns[this.state.currentPatternIndex];
    
    currentPattern.tracks.forEach((track, index) => {
      const chain = this.trackChains[index];
      if (!chain) return;

      const stepData = track.steps[step];
      if (stepData.active && !track.muted) {
        const cutoffValue = track.cutoff ?? 1;
        const freq = 20 * Math.pow(1000, cutoffValue);
        chain.filter.frequency.setTargetAtTime(freq, time, 0.02);
        chain.filter.Q.setTargetAtTime(8, time, 0.02);

        chain.distortion.curve = this.makeDistortionCurve(track.distortionAmount ?? 0);

        stepData.notes.forEach(note => {
          const secondsPerStep = (60.0 / this.state.bpm) / 4;
          const duration = secondsPerStep * note.length;
          chain.instrument.trigger(time, track.volume, note.pitch, duration);
        });
      }
    });
  }

  private scheduler() {
    while (this.nextNoteTime < this.ctx.currentTime + AUDIO_SETTINGS.scheduleAheadTime) {
      this.scheduleNote(this._schedulerStep, this.nextNoteTime);
      this.nextNote();
    }
  }

  public jumpToStep(stepIndex: number) {
    this._schedulerStep = stepIndex;
    this.state.currentStep = stepIndex;
    // We don't reset nextNoteTime to avoid rhythmic jitter, 
    // but the next note scheduled will be the correct one.
  }

  public getContext() {
    return this.ctx;
  }
}
