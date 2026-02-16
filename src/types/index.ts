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

export interface Step {
  active: boolean;
  pitch: number; // Semitones relative to base frequency (0 = default)
}

export interface Track {
  id: string;
  name: string;
  steps: Step[];
  volume: number;
  muted: boolean;
  cutoff: number;      // 0 to 1
  distortionAmount: number; // 0 to 1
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
    cutoff: number;
    distortionAmount: number;
  }[];
}

export interface Instrument {
  trigger(time: number, volume: number, pitch: number): void;
}
