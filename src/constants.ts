import type { Theme } from '@types';

export const UI_SCALE = 1.25;

export const WIN95_THEME: Theme = {
  bg: '#1A1A1A',          // Fond très sombre
  panelBg: '#333333',     // Panneau gris foncé
  panelBevelLight: '#666666',
  panelBevelDark: '#000000',
  stepActive: '#FFCC00',  // Jaune/Orange vif pour les LED
  stepInactive: '#444444', // Steps normaux (sombre)
  stepBevelLight: '#555555',
  stepBevelDark: '#222222',
  playhead: 'rgba(255, 255, 255, 0.4)',
  text: '#E0E0E0',        // Texte clair
};

export const GRID_CONFIG = {
  rows: 4,
  steps: 16,
  buttonWidth: 40,
  buttonHeight: 30,
  gutter: 4,
  labelWidth: 140, // Augmenté de 80 à 140
};

export const INITIAL_BPM = 125;

export const AUDIO_SETTINGS = {
  lookahead: 25.0, // millisecondes
  scheduleAheadTime: 0.1, // secondes
};
