import type { Step } from '@types';

export interface GenrePreset {
  name: string;
  bpm: number;
  pattern: Step[][]; // [trackIndex][stepIndex]
  volumes?: number[]; // [trackIndex]
  cutoffs?: number[]; // [trackIndex]
  distortions?: number[]; // [trackIndex]
}

const s = (active: boolean, pitch: number = 0, length: number = 1): Step => ({ 
    active, 
    notes: active ? [{ pitch, length }] : [] 
});

export const PRESETS: GenrePreset[] = [
  {
    name: 'TECHNO',
    bpm: 135,
    volumes: [0.9, 0.7, 0.5, 0.6, 0.8, 0.9],
    cutoffs: [1.0, 1.0, 0.8, 0.9, 0.4, 0.6],
    distortions: [0.1, 0, 0, 0, 0.2, 0.3],
    pattern: [
      [s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(true), s(true, -2), s(false), s(true, 2), s(true), s(true), s(false), s(true), s(true), s(true), s(false), s(true), s(true), s(true), s(false), s(true)],
      [s(true, -12), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true, -12), s(false), s(false), s(false), s(false), s(false), s(false), s(false)],
    ]
  },
  {
    name: 'HOUSE',
    bpm: 124,
    volumes: [0.8, 0.6, 0.6, 0.7],
    cutoffs: [1.0, 1.0, 1.0, 0.6],
    distortions: [0, 0, 0, 0],
    pattern: [
      [s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false)],
      [s(false), s(false), s(true, -5), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true, -7), s(false), s(false), s(false), s(false), s(false)],
    ]
  },
  {
    name: 'HIPHOP',
    bpm: 90,
    volumes: [1.0, 0.8, 0.4, 0.7, 0.9, 1.0],
    cutoffs: [0.9, 1.0, 0.7, 1.0, 0.5, 0.3],
    distortions: [0.2, 0, 0, 0, 0.1, 0.4],
    pattern: [
      [s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(true, -12), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true, -10), s(false), s(false), s(false), s(false), s(false), s(false), s(false)],
      [s(true, -12), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true, -10), s(false), s(false), s(false), s(false), s(false), s(false), s(false)],
    ]
  },
  {
    name: 'ROCK',
    bpm: 110,
    volumes: [0.8, 0.8, 0.5, 0.7],
    cutoffs: [1.0, 1.0, 1.0, 0.8],
    distortions: [0.1, 0.1, 0, 0.3],
    pattern: [
      [s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(true), s(false), s(true), s(false), s(true), s(false), s(true), s(false), s(true), s(false), s(true), s(false), s(true), s(false), s(true), s(false)],
      [s(true, -12), s(false), s(false), s(true, -12), s(false), s(false), s(true, -12), s(false), s(true, -12), s(false), s(false), s(true, -12), s(false), s(false), s(true, -12), s(false)],
    ]
  },
  {
    name: 'GABBER',
    bpm: 175,
    volumes: [1.0, 0.8, 0.6, 1.0],
    cutoffs: [1.0, 1.0, 1.0, 1.0],
    distortions: [0.8, 0.2, 0, 0.9],
    pattern: [
      [s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false)],
      [s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true)],
    ]
  },
  {
    name: 'FRENCHCORE',
    bpm: 200,
    volumes: [1.0, 0.8, 0.7, 0.9],
    cutoffs: [1.0, 1.0, 0.9, 0.7],
    distortions: [0.6, 0.1, 0, 0.7],
    pattern: [
      [s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false)],
      [s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true)],
      [s(false), s(true, -2), s(true, -2), s(false), s(false), s(true, -2), s(true, -2), s(false), s(false), s(true, -2), s(true, -2), s(false), s(false), s(true, -2), s(true, -2), s(false)],
    ]
  },
  {
    name: 'HARDTEK',
    bpm: 185,
    volumes: [0.9, 0.8, 0.6, 0.9],
    cutoffs: [1.0, 1.0, 1.0, 0.5],
    distortions: [0.4, 0.1, 0, 0.6],
    pattern: [
      [s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(true)],
      [s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false)],
      [s(false), s(true), s(true), s(true), s(false), s(true), s(true), s(true), s(false), s(true), s(true), s(true), s(false), s(true), s(true), s(true)],
    ]
  },
  {
    name: 'ACID',
    bpm: 130,
    volumes: [0.9, 0.7, 0.6, 0.8],
    cutoffs: [1.0, 1.0, 0.9, 0.3],
    distortions: [0.1, 0, 0, 0.6],
    pattern: [
      [s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false)],
      [s(true, 0), s(true, 0), s(true, 12), s(true, 0), s(true, 0), s(true, 0), s(true, 10), s(true, 0), s(true, 7), s(true, 0), s(true, 0), s(true, 12), s(true, 0), s(true, 5), s(true, 0), s(true, 0)],
    ]
  },
  {
    name: 'TRANCE',
    bpm: 138,
    volumes: [0.9, 0.7, 0.6, 0.8],
    cutoffs: [1.0, 1.0, 1.0, 0.7],
    distortions: [0, 0, 0, 0.1],
    pattern: [
      [s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(true), s(true), s(false), s(false), s(true), s(true), s(false), s(false), s(true), s(true), s(false), s(false), s(true), s(true)],
      [s(true, -5), s(true, -5), s(true, -5), s(true, -5), s(true, 0), s(true, 0), s(true, 0), s(true, 0), s(true, 2), s(true, 2), s(true, 2), s(true, 2), s(true, -2), s(true, -2), s(true, -2), s(true, -2)],
    ]
  },
  {
    name: 'ACID TRANCE',
    bpm: 145,
    volumes: [1.0, 0.7, 0.7, 0.9],
    cutoffs: [1.0, 1.0, 0.9, 0.4],
    distortions: [0.2, 0, 0, 0.5],
    pattern: [
      [s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false), s(false), s(false), s(false), s(false), s(true), s(false), s(false), s(false)],
      [s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true), s(true)],
      [s(true, 0), s(true, 3), s(true, 0), s(true, 0), s(true, 7), s(true, 0), s(true, 10), s(true, 0), s(true, 12), s(true, 0), s(true, 0), s(true, 7), s(true, 0), s(true, 5), s(true, 3), s(true, 0)],
    ]
  }
];
