import { AudioEngine } from './AudioEngine';
import { CanvasRenderer } from './CanvasRenderer';
import { WIN95_THEME, THEMES, GRID_CONFIG, INITIAL_BPM } from '@constants';
import { PRESETS } from './presets';
import type { SequencerState, ProjectData, Step, Track, InstrumentType, Pattern } from '@types';

const s = (active: boolean, pitch: number = 0): Step => ({ active, pitch });

const createTrack = (id: string, name: string, type: InstrumentType): Track => ({
  id, name, type, steps: Array(16).fill(0).map(() => s(false)), volume: 0.7, muted: false, cutoff: 1, distortionAmount: 0
});

const createEmptyPattern = (name: string, trackCount: number = 4): Pattern => {
    const types: InstrumentType[] = ['kick', 'snare', 'hihat', 'bass', 'kick', 'snare', 'hihat', 'bass'];
    return { name, tracks: Array(trackCount).fill(0).map((_, i) => createTrack(`${Date.now()}-${i}`, `Track ${i+1}`, types[i])) };
};

const state: SequencerState & { genreName?: string } = {
  bpm: INITIAL_BPM, isPlaying: false, currentStep: 0, currentPatternIndex: 0,
  patterns: Array(8).fill(0).map((_, i) => createEmptyPattern(`Pattern ${i+1}`)),
  genreName: 'INIT', masterVolume: 0.7,
};

const getProjectData = (): ProjectData => ({
  version: '1.1', bpm: state.bpm, genreName: state.genreName || 'CUSTOM', currentPatternIndex: state.currentPatternIndex,
  patterns: state.patterns.map(p => ({ ...p, tracks: p.tracks.map(t => ({ ...t, steps: t.steps.map(st => ({...st})) })) })),
  masterVolume: state.masterVolume
});

const loadProjectData = (data: ProjectData) => {
  state.bpm = data.bpm; state.genreName = data.genreName; state.currentPatternIndex = data.currentPatternIndex ?? 0; state.masterVolume = data.masterVolume ?? 0.7;
  if (data.patterns) {
      state.patterns = data.patterns.map(p => ({ ...p, tracks: p.tracks.map(t => ({ ...t, steps: t.steps.map(st => (typeof st === 'boolean' ? { active: st, pitch: 0 } : { ...st })) })) }));
  }
  audio.rebuildAudioGraph();
};

const saveLocal = () => localStorage.setItem('fl_90s_v1.1_save', JSON.stringify(getProjectData()));
const exportFile = () => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(getProjectData(), null, 2)], { type: 'application/json' }));
  a.download = `fl-90s-v1.1-${Date.now()}.json`; a.click();
};
const triggerImport = () => {
  const input = document.createElement('input'); input.type = 'file'; input.accept = '.json';
  input.onchange = (e: any) => {
    const reader = new FileReader(); reader.onload = (re) => loadProjectData(JSON.parse(re.target?.result as string));
    reader.readAsText(e.target.files[0]);
  };
  input.click();
};

const canvas = document.getElementById('app-canvas') as HTMLCanvasElement;
const renderer = new CanvasRenderer(canvas, WIN95_THEME);
const audio = new AudioEngine(state);
window.addEventListener('resize', () => renderer.resize());
const saved = localStorage.getItem('fl_90s_v1.1_save');
if (saved) { try { loadProjectData(JSON.parse(saved)); } catch(e) {} }

let currentThemeIndex = 0;
let currentGenreIndex = -1;
let clipboardPattern: any = null;

canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / renderer.currentScale;
  const y = (e.clientY - rect.top) / renderer.currentScale;
  const logicalWidth = canvas.width / renderer.currentScale;

  if (y >= 15 && y <= 60) {
    if (x >= 15 && x <= 95) { state.isPlaying ? audio.stop() : audio.start(); return; }
    if (x >= 175 && x <= 275) { state.masterVolume = Math.max(0, Math.min(1, (x - 175) / 100)); saveLocal(); return; }
    const rightXStart = logicalWidth - 350 - 15;
    if (x >= rightXStart && x <= rightXStart + 80) {
      currentGenreIndex = (currentGenreIndex + 1) % PRESETS.length;
      const preset = PRESETS[currentGenreIndex];
      state.bpm = preset.bpm; state.genreName = preset.name;
      const pattern = state.patterns[state.currentPatternIndex];
      preset.pattern.forEach((steps, i) => {
          if (pattern.tracks[i]) {
              pattern.tracks[i].steps = steps.map(s => ({...s}));
              if (preset.volumes) pattern.tracks[i].volume = preset.volumes[i];
              if (preset.cutoffs) pattern.tracks[i].cutoff = preset.cutoffs[i];
              if (preset.distortions) pattern.tracks[i].distortionAmount = preset.distortions[i];
          }
      });
      saveLocal(); return;
    }
    if (x >= rightXStart + 90 && x <= rightXStart + 140) { saveLocal(); return; }
    if (x >= rightXStart + 150 && x <= rightXStart + 200) { exportFile(); return; }
    if (x >= rightXStart + 210 && x <= rightXStart + 260) { triggerImport(); return; }
    if (x >= rightXStart + 270 && x <= rightXStart + 350) {
      currentThemeIndex = (currentThemeIndex + 1) % THEMES.length; renderer.setTheme(THEMES[currentThemeIndex]); return;
    }
  }

  if (y >= 75 && y <= 100) {
      for (let i = 0; i < 8; i++) {
          const px = 120 + i * 35;
          if (x >= px && x <= px + 30) { state.currentPatternIndex = i; saveLocal(); return; }
      }
      
      // COPY
      if (x >= 410 && x <= 460) {
          const currentPattern = state.patterns[state.currentPatternIndex];
          clipboardPattern = JSON.parse(JSON.stringify(currentPattern));
          return;
      }

      // PASTE
      if (x >= 470 && x <= 520 && clipboardPattern) {
          const currentPattern = state.patterns[state.currentPatternIndex];
          clipboardPattern.tracks.forEach((sourceTrack: any, i: number) => {
              if (currentPattern.tracks[i]) {
                  currentPattern.tracks[i].steps = sourceTrack.steps.map((st: any) => ({ ...st }));
                  currentPattern.tracks[i].volume = sourceTrack.volume;
                  currentPattern.tracks[i].cutoff = sourceTrack.cutoff;
                  currentPattern.tracks[i].distortionAmount = sourceTrack.distortionAmount;
                  currentPattern.tracks[i].muted = sourceTrack.muted;
              }
          });
          saveLocal();
          return;
      }
  }

  const gridOffsetY = GRID_CONFIG.gridOffsetY;
  if (y >= gridOffsetY - 35 && y <= gridOffsetY - 15) {
      state.patterns[0].tracks[0].steps.forEach((_, i) => {
          const colX = GRID_CONFIG.labelWidth + i * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
          if (x >= colX && x <= colX + GRID_CONFIG.buttonWidth) state.currentStep = i;
      });
      return;
  }

  const currentPattern = state.patterns[state.currentPatternIndex];
  currentPattern.tracks.forEach((track, rowIndex) => {
    const rowY = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
    if (x >= 20 && x <= 32 && y >= rowY + 11 && y <= rowY + 23) { track.muted = !track.muted; saveLocal(); return; }
    
    // Type Selector
    if (x >= GRID_CONFIG.labelWidth - 100 && x <= GRID_CONFIG.labelWidth - 15 && y >= rowY + 22 && y <= rowY + 34) {
        const types: InstrumentType[] = ['kick', 'snare', 'hihat', 'bass'];
        track.type = types[(types.indexOf(track.type) + 1) % types.length];
        state.patterns.forEach(p => p.tracks[rowIndex].type = track.type);
        audio.rebuildAudioGraph(); saveLocal(); return;
    }

    // DEL Button (à droite)
    const delX = GRID_CONFIG.labelWidth + 16 * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter) + 10;
    if (rowIndex >= 4 && x >= delX && x <= delX + 30 && y >= rowY + 11 && y <= rowY + 26) {
        state.patterns.forEach(p => p.tracks.splice(rowIndex, 1));
        audio.rebuildAudioGraph(); saveLocal(); return;
    }

    if (y >= rowY && y <= rowY + GRID_CONFIG.buttonHeight) {
      track.steps.forEach((step, colIndex) => {
        const colX = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
        if (x >= colX && x <= colX + GRID_CONFIG.buttonWidth) { step.active = !step.active; saveLocal(); }
      });
    }
  });

  if (currentPattern.tracks.length < 8) {
      const addY = gridOffsetY + currentPattern.tracks.length * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter) + 15;
      if (x >= 20 && x <= 140 && y >= addY && y <= addY + 25) {
          state.patterns.forEach(p => p.tracks.push(createTrack(`${Date.now()}`, `Extra ${p.tracks.length + 1}`, 'kick')));
          audio.rebuildAudioGraph(); saveLocal(); return;
      }
  }
  if (!state.isPlaying && audio.getContext().state === 'suspended') audio.getContext().resume();
});

canvas.addEventListener('wheel', (e) => {
  const x = (e.clientX - canvas.getBoundingClientRect().left) / renderer.currentScale;
  const y = (e.clientY - canvas.getBoundingClientRect().top) / renderer.currentScale;
  const gridOffsetY = GRID_CONFIG.gridOffsetY;

  if (Math.sqrt((x - 175)**2 + (y - 33)**2) <= 20) {
    e.preventDefault(); state.bpm = Math.max(40, Math.min(250, state.bpm + (e.deltaY > 0 ? -1 : 1))); saveLocal(); return;
  }

  state.patterns[state.currentPatternIndex].tracks.forEach((track, rowIndex) => {
    const rowY = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
    const knobY = rowY + 17;
    const delta = e.deltaY > 0 ? -0.05 : 0.05;
    if (Math.sqrt((x - 60)**2 + (y - knobY)**2) <= 15) { e.preventDefault(); track.volume = Math.max(0, Math.min(1, track.volume + delta)); saveLocal(); }
    if (Math.sqrt((x - 95)**2 + (y - knobY)**2) <= 15) { e.preventDefault(); track.cutoff = Math.max(0, Math.min(1, track.cutoff + delta)); saveLocal(); }
    if (Math.sqrt((x - 130)**2 + (y - knobY)**2) <= 15) { e.preventDefault(); track.distortionAmount = Math.max(0, Math.min(1, track.distortionAmount + delta)); saveLocal(); }
    if (y >= rowY && y <= rowY + GRID_CONFIG.buttonHeight) {
        track.steps.forEach((step, colIndex) => {
            const colX = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
            if (x >= colX && x <= colX + GRID_CONFIG.buttonWidth && step.active) {
                e.preventDefault(); step.pitch = Math.max(-24, Math.min(24, step.pitch + (e.deltaY > 0 ? -1 : 1))); saveLocal();
            }
        });
    }
  });
}, { passive: false });

window.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); state.isPlaying ? audio.stop() : audio.start(); } });
function loop() { renderer.render(state); requestAnimationFrame(loop); }
loop();
