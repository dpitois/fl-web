import { AudioEngine } from './AudioEngine';
import { CanvasRenderer } from './CanvasRenderer';
import { WIN95_THEME, GRID_CONFIG, INITIAL_BPM } from '@constants';
import type { SequencerState, Pattern } from '@types';

// 1. État Initial
const initialPattern: Pattern = {
  tracks: [
    { id: 'kick', name: 'Kick', steps: Array(16).fill(false), volume: 1 },
    { id: 'snare', name: 'Snare', steps: Array(16).fill(false), volume: 1 },
    { id: 'hihat', name: 'HiHat', steps: Array(16).fill(false), volume: 1 },
    { id: 'bass', name: 'Bass', steps: Array(16).fill(false), volume: 1 },
  ]
};

// Pré-remplissage d'un pattern simple
initialPattern.tracks[0].steps[0] = true;
initialPattern.tracks[0].steps[4] = true;
initialPattern.tracks[0].steps[8] = true;
initialPattern.tracks[0].steps[12] = true;
initialPattern.tracks[2].steps[2] = true;
initialPattern.tracks[2].steps[6] = true;
initialPattern.tracks[2].steps[10] = true;
initialPattern.tracks[2].steps[14] = true;

const state: SequencerState = {
  bpm: INITIAL_BPM,
  isPlaying: false,
  currentStep: 0,
  pattern: initialPattern,
};

// 2. Initialisation des moteurs
const canvas = document.getElementById('app-canvas') as HTMLCanvasElement;
const renderer = new CanvasRenderer(canvas, WIN95_THEME);
const audio = new AudioEngine(state);

// 3. Gestion des interactions
canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  // 3a. Clic sur le bouton Play/Stop (15, 15, 100, 40)
  if (x >= 15 && x <= 115 && y >= 15 && y <= 55) {
    state.isPlaying ? audio.stop() : audio.start();
    return;
  }

  // 3c. Détection du clic sur un bouton de la grille (offset Y: 70)
  const gridOffsetY = 70;
  state.pattern.tracks.forEach((_, rowIndex) => {
    const rowY = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
    
    if (y >= rowY && y <= rowY + GRID_CONFIG.buttonHeight) {
      state.pattern.tracks[rowIndex].steps.forEach((_, colIndex) => {
        const colX = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
        
        if (x >= colX && x <= colX + GRID_CONFIG.buttonWidth) {
          // Toggle du step
          state.pattern.tracks[rowIndex].steps[colIndex] = !state.pattern.tracks[rowIndex].steps[colIndex];
        }
      });
    }
  });

  // Start audio on first interaction if needed
  if (!state.isPlaying && audio.getContext().state === 'suspended') {
    audio.getContext().resume();
  }
});

// Gestion de la molette pour le Knob BPM
canvas.addEventListener('wheel', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  // Zone du Knob BPM (235, 30, radius 15)
  const dx = x - 235;
  const dy = y - 30;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance <= 20) { // Un peu plus large pour le confort
    e.preventDefault();
    const delta = e.deltaY > 0 ? -1 : 1;
    state.bpm = Math.max(40, Math.min(250, state.bpm + delta));
  }
}, { passive: false });

// Gestion du clavier pour Play/Stop
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    state.isPlaying ? audio.stop() : audio.start();
  }
});

// 4. Boucle de rendu
function loop() {
  renderer.render(state);
  requestAnimationFrame(loop);
}

// Lancement
loop();
