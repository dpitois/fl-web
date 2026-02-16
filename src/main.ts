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

  // Détection du clic sur un bouton de la grille
  state.pattern.tracks.forEach((_, rowIndex) => {
    const rowY = 20 + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
    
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

  // Start audio on first interaction (browser requirement)
  if (!state.isPlaying) {
    audio.start();
  } else {
    // Si on clique en dehors de la grille (par exemple en bas), on pourrait gérer le stop
    // Mais ici on va juste utiliser une touche clavier ou un bouton futur.
    // Pour l'instant, toggle simple Play/Stop sur clic fond
    if (y > (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter) * GRID_CONFIG.rows + 20) {
        state.isPlaying ? audio.stop() : audio.start();
    }
  }
});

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
