import { AudioEngine } from './AudioEngine';
import { CanvasRenderer } from './CanvasRenderer';
import { WIN95_THEME, THEMES, GRID_CONFIG, INITIAL_BPM } from '@constants';
import { PRESETS } from './presets';
import type { SequencerState, ProjectData, Step } from '@types';

// 1. État Initial
const s = (active: boolean, pitch: number = 0): Step => ({ active, pitch });

const initialPattern = {
  tracks: [
    { id: 'kick', name: 'Kick', steps: Array(16).fill(0).map(() => s(false)), volume: 0.8, muted: false, cutoff: 1, distortionAmount: 0 },
    { id: 'snare', name: 'Snare', steps: Array(16).fill(0).map(() => s(false)), volume: 0.6, muted: false, cutoff: 1, distortionAmount: 0 },
    { id: 'hihat', name: 'HiHat', steps: Array(16).fill(0).map(() => s(false)), volume: 0.4, muted: false, cutoff: 1, distortionAmount: 0 },
    { id: 'bass', name: 'Bass', steps: Array(16).fill(0).map(() => s(false)), volume: 0.7, muted: false, cutoff: 1, distortionAmount: 0 },
  ]
};

// Pré-remplissage d'un pattern simple
initialPattern.tracks[0].steps[0].active = true;
initialPattern.tracks[0].steps[4].active = true;
initialPattern.tracks[0].steps[8].active = true;
initialPattern.tracks[0].steps[12].active = true;
initialPattern.tracks[2].steps[2].active = true;
initialPattern.tracks[2].steps[6].active = true;
initialPattern.tracks[2].steps[10].active = true;
initialPattern.tracks[2].steps[14].active = true;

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
    steps: t.steps.map(st => ({ ...st })),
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
      // Support de la migration boolean -> object si nécessaire
      state.pattern.tracks[i].steps = tData.steps.map(st => 
        (typeof st === 'boolean') ? { active: st, pitch: 0 } : { ...st }
      );
      state.pattern.tracks[i].volume = tData.volume;
      state.pattern.tracks[i].muted = tData.muted;
      state.pattern.tracks[i].cutoff = tData.cutoff ?? 1;
      state.pattern.tracks[i].distortionAmount = tData.distortionAmount ?? 0;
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
    setTimeout(() => loadProjectData(data), 100);
  } catch(e) {}
}

// 2. Initialisation des moteurs
const canvas = document.getElementById('app-canvas') as HTMLCanvasElement;
const renderer = new CanvasRenderer(canvas, WIN95_THEME);
const audio = new AudioEngine(state);

window.addEventListener('resize', () => {
  renderer.resize();
});

let currentThemeIndex = 0;
let currentGenreIndex = -1;

// 3. Gestion des interactions
canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / renderer.currentScale;
  const y = (e.clientY - rect.top) / renderer.currentScale;
  const logicalWidth = canvas.width / renderer.currentScale;

  // --- TOOLBAR CLICKS ---
  if (y >= 15 && y <= 60) {
    let currX = 15;
    if (x >= currX && x <= currX + 80) { state.isPlaying ? audio.stop() : audio.start(); return; }
    currX += 90;
    currX += 70;
    currX += 45;
    if (x >= currX && x <= currX + 100) { state.masterVolume = Math.max(0, Math.min(1, (x - currX) / 100)); saveLocal(); return; }
    currX += 120;
    const rightSideW = 350;
    let rightX = logicalWidth - rightSideW - 15;
    if (x >= rightX && x <= rightX + 80) {
      currentGenreIndex = (currentGenreIndex + 1) % PRESETS.length;
      const preset = PRESETS[currentGenreIndex];
      state.bpm = preset.bpm;
      state.genreName = preset.name;
      preset.pattern.forEach((steps, trackIndex) => {
        const track = state.pattern.tracks[trackIndex];
        if (track) {
          track.steps = steps.map(s => ({...s}));
          if (preset.volumes) track.volume = preset.volumes[trackIndex];
          if (preset.cutoffs) track.cutoff = preset.cutoffs[trackIndex];
          if (preset.distortions) track.distortionAmount = preset.distortions[trackIndex];
        }
      });
      saveLocal();
      return;
    }
    rightX += 90;
    if (x >= rightX && x <= rightX + 50) { saveLocal(); return; }
    rightX += 60;
    if (x >= rightX && x <= rightX + 50) { exportFile(); return; }
    rightX += 60;
    if (x >= rightX && x <= rightX + 50) { triggerImport(); return; }
    rightX += 60;
    if (x >= rightX && x <= rightX + 80) {
      currentThemeIndex = (currentThemeIndex + 1) % THEMES.length;
      renderer.setTheme(THEMES[currentThemeIndex]);
      return;
    }
  }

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
    if (x >= 20 && x <= 32 && y >= rowY + 11 && y <= rowY + 23) {
      track.muted = !track.muted;
      saveLocal();
      return;
    }
  });

  // 3c. Détection du clic sur un bouton de la grille
  state.pattern.tracks.forEach((track, rowIndex) => {
    const rowY = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
    if (y >= rowY && y <= rowY + GRID_CONFIG.buttonHeight) {
      track.steps.forEach((step, colIndex) => {
        const colX = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
        if (x >= colX && x <= colX + GRID_CONFIG.buttonWidth) {
          step.active = !step.active;
          saveLocal();
        }
      });
    }
  });

  if (!state.isPlaying && audio.getContext().state === 'suspended') {
    audio.getContext().resume();
  }
});

// Gestion de la molette
canvas.addEventListener('wheel', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / renderer.currentScale;
  const y = (e.clientY - rect.top) / renderer.currentScale;
  const gridOffsetY = GRID_CONFIG.gridOffsetY;

  // BPM
  const dx = x - 235;
  const dy = y - 32;
  if (Math.sqrt(dx * dx + dy * dy) <= 20) {
    e.preventDefault();
    state.bpm = Math.max(40, Math.min(250, state.bpm + (e.deltaY > 0 ? -1 : 1)));
    saveLocal();
    return;
  }

  // Track Knobs
  state.pattern.tracks.forEach((track, rowIndex) => {
    const rowY = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
    const knobY = rowY + 17;
    const delta = e.deltaY > 0 ? -0.05 : 0.05;

    if (Math.sqrt((x - 60)**2 + (y - knobY)**2) <= 15) { e.preventDefault(); track.volume = Math.max(0, Math.min(1, track.volume + delta)); saveLocal(); }
    if (Math.sqrt((x - 95)**2 + (y - knobY)**2) <= 15) { e.preventDefault(); track.cutoff = Math.max(0, Math.min(1, track.cutoff + delta)); saveLocal(); }
    if (Math.sqrt((x - 130)**2 + (y - knobY)**2) <= 15) { e.preventDefault(); track.distortionAmount = Math.max(0, Math.min(1, track.distortionAmount + delta)); saveLocal(); }
    
    // NOUVEAU : Changement de PITCH sur les steps
    if (y >= rowY && y <= rowY + GRID_CONFIG.buttonHeight) {
        track.steps.forEach((step, colIndex) => {
            const colX = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
            if (x >= colX && x <= colX + GRID_CONFIG.buttonWidth && step.active) {
                e.preventDefault();
                step.pitch = Math.max(-24, Math.min(24, step.pitch + (e.deltaY > 0 ? -1 : 1)));
                saveLocal();
            }
        });
    }
  });
}, { passive: false });

window.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); state.isPlaying ? audio.stop() : audio.start(); } });

function loop() { renderer.render(state); requestAnimationFrame(loop); }
loop();
