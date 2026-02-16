import type { Theme } from '@types';

export const WIN95_THEME: Theme = {
  bg: '#444444',
  panelBg: '#C0C0C0',
  panelBevelLight: '#FFFFFF',
  panelBevelDark: '#808080',
  stepActive: '#FF4D00', // Orange vif style FL
  stepInactive: '#999999',
  stepBevelLight: '#DFDFDF',
  stepBevelDark: '#444444',
  playhead: 'rgba(255, 255, 255, 0.3)',
  text: '#000000',
};

export const GRID_CONFIG = {
  rows: 4,
  steps: 16,
  buttonWidth: 40,
  buttonHeight: 30,
  gutter: 4,
  labelWidth: 80,
};

export const INITIAL_BPM = 125;

export const AUDIO_SETTINGS = {
  lookahead: 25.0, // millisecondes
  scheduleAheadTime: 0.1, // secondes
};
