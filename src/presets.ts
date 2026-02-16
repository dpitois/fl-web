import type { Step } from '@types';

export interface GenrePreset {
  name: string;
  bpm: number;
  pattern: Step[][]; // [trackIndex][stepIndex]
  volumes?: number[]; // [trackIndex]
  cutoffs?: number[]; // [trackIndex]
}

export const PRESETS: GenrePreset[] = [
  {
    name: 'TECHNO',
    bpm: 135,
    volumes: [0.9, 0.7, 0.5, 0.8],
    cutoffs: [1.0, 1.0, 0.8, 0.4], // Basse filtrée pour le côté "underground"
    pattern: [
      [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
      [true, true, false, true, true, true, false, true, true, true, false, true, true, true, false, true],
    ]
  },
  {
    name: 'HOUSE',
    bpm: 124,
    volumes: [0.8, 0.6, 0.6, 0.7],
    cutoffs: [1.0, 1.0, 1.0, 0.6],
    pattern: [
      [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
      [false, false, true, false, false, false, false, false, false, false, true, false, false, false, false, false],
    ]
  },
  {
    name: 'HIPHOP',
    bpm: 90,
    volumes: [1.0, 0.8, 0.4, 0.9],
    cutoffs: [0.9, 1.0, 0.7, 0.5],
    pattern: [
      [true, false, false, false, false, false, false, true, false, true, false, false, false, false, false, false],
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],
      [true, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false],
    ]
  },
  {
    name: 'ROCK',
    bpm: 110,
    volumes: [0.8, 0.8, 0.5, 0.7],
    cutoffs: [1.0, 1.0, 1.0, 0.8],
    pattern: [
      [true, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false],
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false],
      [true, false, false, true, false, false, true, false, true, false, false, true, false, false, true, false],
    ]
  },
  {
    name: 'GABBER',
    bpm: 175,
    volumes: [1.0, 0.8, 0.6, 1.0],
    cutoffs: [1.0, 1.0, 1.0, 1.0], // Tout ouvert pour le maximum de bruit
    pattern: [
      [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
      [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],
    ]
  },
  {
    name: 'FRENCHCORE',
    bpm: 200,
    volumes: [1.0, 0.8, 0.7, 0.9],
    cutoffs: [1.0, 1.0, 0.9, 0.7],
    pattern: [
      [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],
      [false, true, true, false, false, true, true, false, false, true, true, false, false, true, true, false],
    ]
  },
  {
    name: 'HARDTEK',
    bpm: 185,
    volumes: [0.9, 0.8, 0.6, 0.9],
    cutoffs: [1.0, 1.0, 1.0, 0.5], // Basse bien filtrée et résonante
    pattern: [
      [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      [false, false, false, false, true, false, false, true, false, false, false, false, true, false, false, true],
      [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
      [false, true, true, true, false, true, true, true, false, true, true, true, false, true, true, true],
    ]
  }
];
