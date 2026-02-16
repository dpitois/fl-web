import { AudioEngine } from './AudioEngine';
import { CanvasRenderer } from './CanvasRenderer';
import { WIN95_THEME, THEMES, GRID_CONFIG, INITIAL_BPM, UI_SCALE } from '@constants';
import { PRESETS } from './presets';
import type { SequencerState, ProjectData } from '@types';

// 1. État Initial
const initialPattern = {
  tracks: [
    { id: 'kick', name: 'Kick', steps: Array(16).fill(false), volume: 0.8, muted: false, cutoff: 1, distortionAmount: 0 },
    { id: 'snare', name: 'Snare', steps: Array(16).fill(false), volume: 0.6, muted: false, cutoff: 1, distortionAmount: 0 },
    { id: 'hihat', name: 'HiHat', steps: Array(16).fill(false), volume: 0.4, muted: false, cutoff: 1, distortionAmount: 0 },
    { id: 'bass', name: 'Bass', steps: Array(16).fill(false), volume: 0.7, muted: false, cutoff: 1, distortionAmount: 0 },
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

const state: SequencerState & { genreName?: string } = {
  bpm: INITIAL_BPM,
  isPlaying: false,
  currentStep: 0,
  pattern: initialPattern,
  genreName: 'CUSTOM',
  masterVolume: 0.7,
};

// --- FONCTIONS DE PERSISTANCE ---

const getProjectData = (): ProjectData => ({
  version: '1.0',
  bpm: state.bpm,
  genreName: state.genreName || 'CUSTOM',
  tracks: state.pattern.tracks.map(t => ({
    id: t.id,
    steps: [...t.steps],
    volume: t.volume,
    muted: t.muted,
    cutoff: t.cutoff,
    distortionAmount: t.distortionAmount
  }))
});

const loadProjectData = (data: ProjectData) => {
  state.bpm = data.bpm;
  state.genreName = data.genreName;
  data.tracks.forEach((tData, i) => {
    if (state.pattern.tracks[i]) {
      state.pattern.tracks[i].steps = [...tData.steps];
      state.pattern.tracks[i].volume = tData.volume;
      state.pattern.tracks[i].muted = tData.muted;
      state.pattern.tracks[i].cutoff = (tData as any).cutoff ?? 1;
      state.pattern.tracks[i].distortionAmount = (tData as any).distortionAmount ?? 0;
    }
  });
};

const saveLocal = () => {
  localStorage.setItem('fl_90s_save', JSON.stringify(getProjectData()));
};

const exportFile = () => {
  const data = JSON.stringify(getProjectData(), null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `fl-90s-${Date.now()}.json`;
  a.click();
};

const triggerImport = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.onchange = (e: any) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (re) => {
      try {
        const data = JSON.parse(re.target?.result as string);
        loadProjectData(data);
      } catch (err) {
        alert('Format de fichier invalide');
      }
    };
    reader.readAsText(file);
  };
  input.click();
};

// Chargement auto au démarrage
const saved = localStorage.getItem('fl_90s_save');
if (saved) {
  try {
    const data = JSON.parse(saved);
    // On attend un peu que tout soit prêt pour charger
    setTimeout(() => loadProjectData(data), 100);
  } catch(e) {}
}

// 2. Initialisation des moteurs
const canvas = document.getElementById('app-canvas') as HTMLCanvasElement;
const renderer = new CanvasRenderer(canvas, WIN95_THEME);
const audio = new AudioEngine(state);
let currentThemeIndex = 0;
let currentGenreIndex = -1;

// 3. Gestion des interactions
canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / UI_SCALE;
  const y = (e.clientY - rect.top) / UI_SCALE;
  const logicalWidth = canvas.width / UI_SCALE;

  // --- TOOLBAR CLICKS (y: 15 to 60) ---
  if (y >= 15 && y <= 60) {
    let currX = 15;

    // 1. Play Button (15 to 95)
    if (x >= currX && x <= currX + 80) {
      state.isPlaying ? audio.stop() : audio.start();
      return;
    }
    currX += 90;

    // 2. Tempo Display (non-interactive)
    currX += 70;

    // 3. Tempo Knob (Check circle)
    const tdx = x - (currX + 15);
    const tdy = y - (15 + 18);
    if (Math.sqrt(tdx * tdx + tdy * tdy) <= 20) {
      // Le changement de tempo se fait à la molette, 
      // mais on pourrait ajouter un drag ici plus tard.
      return;
    }
    currX += 45;

    // 4. Volume Slider (currX to currX + 100)
    if (x >= currX && x <= currX + 100) {
      state.masterVolume = Math.max(0, Math.min(1, (x - currX) / 100));
      saveLocal();
      return;
    }
    currX += 120;

    // Boutons de droite (calculés depuis la droite avec 15px de padding)
    const rightSideW = 350;
    let rightX = logicalWidth - rightSideW - 15;

    // 5. Genre
    if (x >= rightX && x <= rightX + 80) {
      currentGenreIndex = (currentGenreIndex + 1) % PRESETS.length;
      const preset = PRESETS[currentGenreIndex];
      state.bpm = preset.bpm;
      state.genreName = preset.name;
      preset.pattern.forEach((steps, trackIndex) => {
        const track = state.pattern.tracks[trackIndex];
        if (track) {
          track.steps = [...steps];
          if (preset.volumes) track.volume = preset.volumes[trackIndex];
          if (preset.cutoffs) track.cutoff = preset.cutoffs[trackIndex];
          if (preset.distortions) track.distortionAmount = preset.distortions[trackIndex];
        }
      });
      saveLocal();
      return;
    }
    rightX += 90;

    // 6. Save
    if (x >= rightX && x <= rightX + 50) { saveLocal(); return; }
    rightX += 60;

    // 7. Exp
    if (x >= rightX && x <= rightX + 50) { exportFile(); return; }
    rightX += 60;

    // 8. Imp
    if (x >= rightX && x <= rightX + 50) { triggerImport(); return; }
    rightX += 60;

    // 9. Skin
    if (x >= rightX && x <= rightX + 80) {
      currentThemeIndex = (currentThemeIndex + 1) % THEMES.length;
      renderer.setTheme(THEMES[currentThemeIndex]);
      return;
    }
  }

  // --- REST OF CLICKS ---
  // (Playhead, Tracks, Grid...)

  // 3e. Clic sur la barre de transport (Playhead LEDs)
  const gridOffsetY = GRID_CONFIG.gridOffsetY;
  const playheadY = gridOffsetY - 20;
  if (y >= playheadY - 5 && y <= playheadY + 15) {
    state.pattern.tracks[0].steps.forEach((_, colIndex) => {
      const colX = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
      if (x >= colX && x <= colX + GRID_CONFIG.buttonWidth) {
        state.currentStep = colIndex;
      }
    });
    return;
  }

  // 3b. Clics sur les contrôles de piste (Mute)
  state.pattern.tracks.forEach((track, rowIndex) => {
    const rowY = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
    
    // Check Mute Button (20, rowY + 11, 12x12)
    if (x >= 20 && x <= 32 && y >= rowY + 11 && y <= rowY + 23) {
      track.muted = !track.muted;
      saveLocal();
      return;
    }
  });

  // 3c. Détection du clic sur un bouton de la grille (offset Y: 70)
  state.pattern.tracks.forEach((_, rowIndex) => {
    const rowY = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
    
    if (y >= rowY && y <= rowY + GRID_CONFIG.buttonHeight) {
      state.pattern.tracks[rowIndex].steps.forEach((_, colIndex) => {
        const colX = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
        
        if (x >= colX && x <= colX + GRID_CONFIG.buttonWidth) {
          // Toggle du step
          state.pattern.tracks[rowIndex].steps[colIndex] = !state.pattern.tracks[rowIndex].steps[colIndex];
          saveLocal();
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
  const x = (e.clientX - rect.left) / UI_SCALE;
  const y = (e.clientY - rect.top) / UI_SCALE;

  // Zone du Knob BPM (235, 32, radius 14)
  const dx = x - 235;
  const dy = y - 32;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance <= 20) { // Un peu plus large pour le confort
    e.preventDefault();
    const delta = e.deltaY > 0 ? -1 : 1;
    state.bpm = Math.max(40, Math.min(250, state.bpm + delta));
    saveLocal();
    return;
  }

  // Knobs de volume et filtre des pistes (x: 60/95, y: rowY + 17, radius 12)
  const gridOffsetY_wheel = GRID_CONFIG.gridOffsetY;
  state.pattern.tracks.forEach((track, rowIndex) => {
    const rowY = gridOffsetY_wheel + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
    const knobCenterY = rowY + 17;
    
    // Volume Knob (60)
    const kdx = x - 60;
    const kdy = y - knobCenterY;
    const kdist = Math.sqrt(kdx * kdx + kdy * kdy);

    if (kdist <= 15) {
      e.preventDefault();
      const kdelta = e.deltaY > 0 ? -0.05 : 0.05;
      track.volume = Math.max(0, Math.min(1, track.volume + kdelta));
      saveLocal();
    }

    // Filter Knob (95)
    const fdx = x - 95;
    const fdy = y - knobCenterY;
    const fdist = Math.sqrt(fdx * fdx + fdy * fdy);
    if (fdist <= 15) {
      e.preventDefault();
      const fdelta = e.deltaY > 0 ? -0.05 : 0.05;
      track.cutoff = Math.max(0, Math.min(1, track.cutoff + fdelta));
      saveLocal();
    }

    // Distortion Knob (x: 130)
    const ddx = x - 130;
    const ddy = y - knobCenterY;
    const ddist = Math.sqrt(ddx * ddx + ddy * ddy);
    if (ddist <= 15) {
      e.preventDefault();
      const ddelta = e.deltaY > 0 ? -0.05 : 0.05;
      track.distortionAmount = Math.max(0, Math.min(1, track.distortionAmount + ddelta));
      saveLocal();
    }
  });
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
