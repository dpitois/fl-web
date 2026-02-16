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

  private instruments: Instrument[];

  constructor(state: SequencerState) {
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.state = state;
    this.instruments = [
      new KickSynth(this.ctx),
      new SnareSynth(this.ctx),
      new HiHatSynth(this.ctx),
      new BassSynth(this.ctx),
    ];
  }

  public async start() {
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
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
    this.state.pattern.tracks.forEach((track, index) => {
      if (track.steps[step] && this.instruments[index] && !track.muted) {
        this.instruments[index].trigger(time, track.volume);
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
