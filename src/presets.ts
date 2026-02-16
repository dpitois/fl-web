import type { Step } from '@types';

export interface GenrePreset {
  name: string;
  bpm: number;
  pattern: Step[][]; // [trackIndex][stepIndex]
}

export const PRESETS: GenrePreset[] = [
  {
    name: 'TECHNO',
    bpm: 135,
    pattern: [
      [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false], // Kick
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false], // Snare
      [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false], // HiHat (Off-beat)
      [true, true, false, true, true, true, false, true, true, true, false, true, true, true, false, true], // Bass (Rolling)
    ]
  },
  {
    name: 'HOUSE',
    bpm: 124,
    pattern: [
      [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false], // Kick
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false], // Snare
      [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false], // HiHat
      [false, false, true, false, false, false, false, false, false, false, true, false, false, false, false, false], // Bass
    ]
  },
  {
    name: 'HIPHOP',
    bpm: 90,
    pattern: [
      [true, false, false, false, false, false, false, true, false, true, false, false, false, false, false, false], // Kick
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false], // Snare
      [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true], // HiHat (Straight)
      [true, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false], // Bass
    ]
  },
  {
    name: 'ROCK',
    bpm: 110,
    pattern: [
      [true, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false], // Kick
      [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false], // Snare
      [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false], // HiHat
      [true, false, false, true, false, false, true, false, true, false, false, true, false, false, true, false], // Bass
    ]
  },
  {
    name: 'GABBER',
    bpm: 175,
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
    pattern: [
      [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      [false, false, false, false, true, false, false, true, false, false, false, false, true, false, false, true],
      [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
      [false, true, true, true, false, true, true, true, false, true, true, true, false, true, true, true],
    ]
  }
];
