import type { Theme } from '@types';

export const UI_SCALE = 1.25;

export const WIN95_THEME: Theme = {
  name: 'WIN95',
  bg: '#1A1A1A',
  panelBg: '#333333',
  panelBevelLight: '#666666',
  panelBevelDark: '#000000',
  stepActive: '#FFCC00',
  stepInactive: '#444444',
  stepBevelLight: '#555555',
  stepBevelDark: '#222222',
  playhead: 'rgba(255, 255, 255, 0.4)',
  text: '#E0E0E0',
};

export const MONOKAI_THEME: Theme = {
  name: 'MONOKAI',
  bg: '#272822',
  panelBg: '#3E3D32',
  panelBevelLight: '#75715E',
  panelBevelDark: '#171714',
  stepActive: '#A6E22E', // Green
  stepInactive: '#49483E',
  stepBevelLight: '#666447',
  stepBevelDark: '#272822',
  playhead: 'rgba(249, 38, 114, 0.4)', // Pink
  text: '#F8F8F2',
};

export const NORD_THEME: Theme = {
  name: 'NORDIC',
  bg: '#2E3440',
  panelBg: '#3B4252',
  panelBevelLight: '#4C566A',
  panelBevelDark: '#242933',
  stepActive: '#88C0D0', // Blue
  stepInactive: '#434C5E',
  stepBevelLight: '#4C566A',
  stepBevelDark: '#2E3440',
  playhead: 'rgba(143, 188, 187, 0.4)',
  text: '#D8DEE9',
};

export const THEMES = [WIN95_THEME, MONOKAI_THEME, NORD_THEME];

export const GRID_CONFIG = {
  rows: 4,
  steps: 16,
  buttonWidth: 40,
  buttonHeight: 34, // Augmenté de 30 à 34
  gutter: 4,
  labelWidth: 160,  // Augmenté de 140 à 160
  gridOffsetY: 110, // Un peu plus bas pour la barre d'outils
};

export const INITIAL_BPM = 125;

export const AUDIO_SETTINGS = {
  lookahead: 25.0, // millisecondes
  scheduleAheadTime: 0.1, // secondes
};
