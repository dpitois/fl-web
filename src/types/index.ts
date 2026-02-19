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

export type InstrumentType = 'kick' | 'snare' | 'hihat' | 'bass' | 'clap' | 'bass808' | 'lead';

export interface Note {
  pitch: number;
  length: number;
}

export interface UIAction {
  type: string;
  data?: any;
}

export interface Step {
  active: boolean;
  notes: Note[];
}

export interface Track {
  id: string;
  name: string;
  type: InstrumentType;
  steps: Step[];
  volume: number;
  muted: boolean;
  cutoff: number;
  distortionAmount: number;
}

export interface Pattern {
  name: string;
  tracks: Track[];
}

export interface SequencerState {
  bpm: number;
  isPlaying: boolean;
  currentStep: number;
  currentPatternIndex: number;
  patterns: Pattern[];
  masterVolume: number; 
  editingTrackIndex?: number; 
  modalPos?: { x: number, y: number };
  drawingNote?: { col: number, row: number, length: number };
  playlist: number[];
  playlistPointer: number;
  isPlaylistMode: boolean;
}

export interface ProjectData {
  version: string;
  bpm: number;
  genreName: string;
  currentPatternIndex: number;
  patterns: Pattern[];
  masterVolume: number;
  playlist?: number[];
  isPlaylistMode?: boolean;
}

export interface Instrument {
  trigger(time: number, volume: number, pitch: number, duration?: number): void;
  stop(): void;
}

// --- UI INFRASTRUCTURE ---

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type LayoutOrientation = 'horizontal' | 'vertical';
