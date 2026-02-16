import { AUDIO_SETTINGS } from '@constants';
import { KickSynth } from '@synths/Kick';
import { SnareSynth } from '@synths/Snare';
import { HiHatSynth } from '@synths/HiHat';
import { BassSynth } from '@synths/Bass';
import type { SequencerState, Instrument } from '@types';

export class AudioEngine {
  private ctx: AudioContext;
  private nextNoteTime: number = 0;
  private timerID?: number;
  private state: SequencerState;

  private instruments: Instrument[] = [];
  private trackFilters: BiquadFilterNode[] = [];
  private trackDistortions: WaveShaperNode[] = [];
  private masterGain: GainNode;

  constructor(state: SequencerState) {
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.state = state;

    // 1. Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.state.masterVolume;
    this.masterGain.connect(this.ctx.destination);

    // 2. Initialisation des effets par piste
    this.state.pattern.tracks.forEach(() => {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 20000;
      filter.Q.value = 8;
      filter.connect(this.masterGain);
      this.trackFilters.push(filter);

      const distortion = this.ctx.createWaveShaper();
      distortion.oversample = '4x';
      distortion.connect(filter); // Distortion -> Filter
      this.trackDistortions.push(distortion);
    });

    // 3. Création des instruments connectés à leurs distorsions respectives
    this.instruments = [
      new KickSynth(this.ctx, this.trackDistortions[0]),
      new SnareSynth(this.ctx, this.trackDistortions[1]),
      new HiHatSynth(this.ctx, this.trackDistortions[2]),
      new BassSynth(this.ctx, this.trackDistortions[3]),
    ];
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
      
      // Warm-up : on joue un silence sur tous les instruments pour "réveiller" le graphe
      const now = this.ctx.currentTime;
      this.instruments.forEach(inst => inst.trigger(now, 0, 0));
    }
    this.state.isPlaying = true;
    this.nextNoteTime = this.ctx.currentTime;
    this.scheduler();
  }

  public stop() {
    this.state.isPlaying = false;
    if (this.timerID) {
      clearTimeout(this.timerID);
    }
  }

  private nextNote() {
    const secondsPerBeat = 60.0 / this.state.bpm;
    const secondsPerStep = secondsPerBeat / 4; // 16th notes
    this.nextNoteTime += secondsPerStep;

    this.state.currentStep = (this.state.currentStep + 1) % 16;
  }

  private scheduleNote(step: number, time: number) {
    // Update master volume
    this.masterGain.gain.setTargetAtTime(this.state.masterVolume, time, 0.02);

    this.state.pattern.tracks.forEach((track, index) => {
      const stepData = track.steps[step];
      if (stepData.active && this.instruments[index] && !track.muted) {
        // Correction : 0 ?? 1 pour éviter que 0 soit ignoré
        const cutoffValue = track.cutoff ?? 1;
        // 20Hz * 1000^x -> 20Hz à 20000Hz
        const freq = 20 * Math.pow(1000, cutoffValue);
        
        this.trackFilters[index].frequency.setTargetAtTime(freq, time, 0.02);
        this.trackFilters[index].Q.setTargetAtTime(8, time, 0.02);

        // Mise à jour de la distorsion
        const distAmount = track.distortionAmount ?? 0;
        this.trackDistortions[index].curve = this.makeDistortionCurve(distAmount);

        this.instruments[index].trigger(time, track.volume, stepData.pitch);
      }
    });
  }

  private scheduler() {
    while (this.nextNoteTime < this.ctx.currentTime + AUDIO_SETTINGS.scheduleAheadTime) {
      this.scheduleNote(this.state.currentStep, this.nextNoteTime);
      this.nextNote();
    }
    this.timerID = window.setTimeout(() => this.scheduler(), AUDIO_SETTINGS.lookahead);
  }

  public getContext() {
    return this.ctx;
  }
}
