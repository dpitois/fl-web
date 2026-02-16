export interface Theme {
  name: string;
  bg: string;
  panelBg: string;
  panelBevelLight: string;
  panelBevelDark: string;
  stepActive: string;
  stepInactive: string;
  stepBevelLight: string;
  stepBevelDark: string;
  playhead: string;
  text: string;
}

export type Step = boolean;

export interface Track {
  id: string;
  name: string;
  steps: Step[];
  volume: number;
  muted: boolean;
  cutoff: number;      // 0 to 1
  distortion: boolean;
}

export interface Pattern {
  tracks: Track[];
}

export interface SequencerState {
  bpm: number;
  isPlaying: boolean;
  currentStep: number;
  pattern: Pattern;
  masterVolume: number; // 0 to 1
}

export interface ProjectData {
  version: string;
  bpm: number;
  genreName: string;
  tracks: {
    id: string;
    steps: Step[];
    volume: number;
    muted: boolean;
  }[];
}

export interface Instrument {
  trigger(time: number, volume: number, destination: AudioNode): void;
}
