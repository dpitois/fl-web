import { AudioEngine } from '@/AudioEngine';
import { CanvasRenderer } from '@/CanvasRenderer';
import { WIN95_THEME, THEMES, GRID_CONFIG, INITIAL_BPM } from '@constants';
import { PRESETS } from './presets';
import type { SequencerState, ProjectData, Step, Track, InstrumentType, Pattern } from '@types';

import { Panel, StackPanel, Button, Knob, Slider, StepButton, LED, Spacer, Modal, PianoRoll, Graphics } from '@ui';

// --- HELPERS ---
const s = (active: boolean, pitch: number = 0, length: number = 1): Step => ({ 
    active, 
    notes: active ? [{ pitch, length }] : [] 
});
const createTrack = (id: string, name: string, type: InstrumentType): Track => ({
  id, name, type, steps: Array(16).fill(0).map(() => s(false)), volume: 0.7, muted: false, cutoff: 1, distortionAmount: 0
});
const createEmptyPattern = (name: string, trackCount: number = 7): Pattern => {
    const types: InstrumentType[] = ['kick', 'snare', 'hihat', 'clap', 'bass', 'bass808', 'lead'];
    const names = ['KICK', 'SNARE', 'HI-HAT', 'CLAP', 'BASS', '808 BASS', 'LEAD'];
    return { name, tracks: Array(trackCount).fill(0).map((_, i) => createTrack(`${Date.now()}-${i}`, names[i], types[i])) };
};

// --- STATE ---
const state: SequencerState & { genreName?: string } = {
  bpm: INITIAL_BPM, isPlaying: false, currentStep: 0, currentPatternIndex: 0,
  patterns: Array(8).fill(0).map((_, i) => createEmptyPattern(`Pattern ${i+1}`)),
  genreName: 'INIT', masterVolume: 0.7,
  editingTrackIndex: undefined,
  modalPos: { x: 100, y: 100 },
  playlist: [],
  playlistPointer: 0,
  isPlaylistMode: false,
};

// --- AUDIO & RENDERER ---
const canvas = document.getElementById('app-canvas') as HTMLCanvasElement;
const renderer = new CanvasRenderer(canvas, WIN95_THEME);
const audio = new AudioEngine(state);

audio.onStepChange = () => {
    // Plus besoin de rebuildUI() ici, les composants se mettent à jour d'eux-mêmes au rendu
};

audio.onPatternChange = () => {
    rebuildUI();
};

// --- PERSISTENCE ---
const getProjectData = (): ProjectData => ({
  version: '1.1', bpm: state.bpm, genreName: state.genreName || 'CUSTOM', currentPatternIndex: state.currentPatternIndex,
  patterns: state.patterns.map(p => ({ ...p, tracks: p.tracks.map(t => ({ ...t, steps: t.steps.map(st => ({...st})) })) })),
  masterVolume: state.masterVolume,
  playlist: state.playlist,
  isPlaylistMode: state.isPlaylistMode
});
const saveLocal = () => {
    localStorage.setItem('fl_90s_v1.1_save', JSON.stringify(getProjectData()));
};
const loadProjectData = (data: ProjectData) => {
  state.bpm = data.bpm; state.genreName = data.genreName; state.currentPatternIndex = data.currentPatternIndex ?? 0; state.masterVolume = data.masterVolume ?? 0.7;
  state.playlist = data.playlist || [];
  state.isPlaylistMode = data.isPlaylistMode || false;
  if (data.patterns) state.patterns = data.patterns.map(p => ({ ...p, tracks: p.tracks.map(t => ({ ...t, steps: t.steps.map(st => {
      if (typeof st === 'boolean') return { active: st, notes: st ? [{ pitch: 0, length: 1 }] : [] };
      if (!st.notes) return { active: st.active, notes: st.active ? [{ pitch: (st as any).pitch || 0, length: 1 }] : [] };
      return st;
  }) })) }));
  state.modalPos = { x: 100, y: 100 };
  audio.rebuildAudioGraph();
  rebuildUI();
};

// --- UI TREE ---
let currentThemeIndex = 0;
let currentGenreIndex = -1;
let clipboardPattern: Pattern | null = null;
let isDraggingModal = false;
let dragOffset = { x: 0, y: 0 };

const root = new Panel({ x: 5, y: 5 });
renderer.rootElement = root;

// --- CENTRAL DISPATCHER ---
root.onChildAction = (action: string, data: any) => {
    let needsRebuild = false;

    switch (action) {
        case 'START_STOP':
            state.isPlaying ? audio.stop() : audio.start();
            break;
        case 'SET_BPM':
            state.bpm = Math.round(data);
            break;
        case 'SET_VOLUME':
            state.masterVolume = data;
            break;
        case 'CHANGE_PATTERN':
            state.currentPatternIndex = data;
            needsRebuild = true;
            break;
        case 'TOGGLE_PLAYLIST_MODE':
            state.isPlaylistMode = !state.isPlaylistMode;
            state.playlistPointer = 0;
            if (state.isPlaylistMode && state.playlist.length > 0) state.currentPatternIndex = state.playlist[0];
            needsRebuild = true;
            break;
        case 'ADD_TO_PLAYLIST':
            state.playlist.push(state.currentPatternIndex);
            needsRebuild = true;
            break;
        case 'CLEAR_PLAYLIST':
            state.playlist = [];
            state.playlistPointer = 0;
            needsRebuild = true;
            break;
        case 'REMOVE_FROM_PLAYLIST':
            state.playlist.splice(data, 1);
            needsRebuild = true;
            break;
        case 'TOGGLE_MUTE':
            state.patterns[state.currentPatternIndex].tracks[data].muted = !state.patterns[state.currentPatternIndex].tracks[data].muted;
            break;
        case 'SET_TRACK_VOLUME':
            state.patterns[state.currentPatternIndex].tracks[data.trackIndex].volume = data.value;
            break;
        case 'SET_TRACK_CUTOFF':
            state.patterns[state.currentPatternIndex].tracks[data.trackIndex].cutoff = data.value;
            break;
        case 'SET_TRACK_DISTORTION':
            state.patterns[state.currentPatternIndex].tracks[data.trackIndex].distortionAmount = data.value;
            break;
        case 'TOGGLE_STEP':
            const track = state.patterns[state.currentPatternIndex].tracks[data.trackIndex];
            const step = track.steps[data.stepIndex];
            step.active = !step.active;
            // Ensure at least one note exists if we just activated the step
            if (step.active && step.notes.length === 0) {
                step.notes.push({ pitch: 0, length: 1 });
            }
            break;
        case 'CHANGE_STEP_PITCH':
            const trk = state.patterns[state.currentPatternIndex].tracks[data.trackIndex];
            const stp = trk.steps[data.stepIndex];
            if (stp.notes.length === 0) stp.notes.push({ pitch: 0, length: 1 });
            stp.notes[0].pitch = Math.max(-24, Math.min(24, stp.notes[0].pitch + data.delta));
            break;
        case 'JUMP_TRANSPORT':
            audio.jumpToStep(data);
            break;
        case 'EDIT_TRACK':
            state.editingTrackIndex = data;
            needsRebuild = true;
            break;
        case 'CLOSE_MODAL':
            state.editingTrackIndex = undefined;
            needsRebuild = true;
            break;
        case 'NEXT_INSTRUMENT_TYPE':
            const trackIndex = data;
            const t = state.patterns[state.currentPatternIndex].tracks[trackIndex];
            const types: InstrumentType[] = ['kick', 'snare', 'hihat', 'clap', 'bass', 'bass808', 'lead'];
            t.type = types[(types.indexOf(t.type) + 1) % types.length];
            state.patterns.forEach(p => { if (p.tracks[trackIndex]) p.tracks[trackIndex].type = t.type; });
            audio.rebuildAudioGraph();
            needsRebuild = true;
            break;
        case 'SAVE_PROJECT':
            saveLocal();
            return;
    }
    
    saveLocal();
    if (needsRebuild) {
        rebuildUI();
    }
};

function rebuildUI() {
    root.children = [];
    const mainStack = new StackPanel('vertical', 15);
    mainStack.x = 10; mainStack.y = 10;
    root.addChild(mainStack);

    // 1. TOOLBAR
    const toolbar = new StackPanel('horizontal', 10);
    toolbar.alignItems = 'center';
    mainStack.addChild(toolbar);

    const playBtn = new Button(state.isPlaying ? 'STOP' : 'PLAY', 80, 45, undefined, { type: 'START_STOP' });
    playBtn.isPressed = state.isPlaying;
    toolbar.addChild(playBtn);

    const tempoBox = new StackPanel('horizontal', 5);
    tempoBox.alignItems = 'center';
    toolbar.addChild(tempoBox);
    const tempoDisplay = new Panel({ width: 60, height: 45 }, true);
    const oldRender = tempoDisplay.render.bind(tempoDisplay);
    tempoDisplay.render = (ctx, theme) => {
        oldRender(ctx, theme);
        ctx.fillStyle = '#FF0000'; ctx.font = 'bold 18px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText(`${state.bpm}`, tempoDisplay.absolutePosition.x + 30, tempoDisplay.absolutePosition.y + 30);
    };
    tempoBox.addChild(tempoDisplay);
    const tempoKnobStack = new StackPanel('vertical', 2);
    tempoKnobStack.alignItems = 'center';
    tempoKnobStack.addChild(new Knob('', 14, state.bpm, 40, 250, (val) => root.onChildAction('SET_BPM', val)));
    const tempoLabel = new Button('TEMPO', 40, 10); tempoLabel.fontSize = 'bold 7px Arial';
    tempoKnobStack.addChild(tempoLabel);
    tempoBox.addChild(tempoKnobStack);

    toolbar.addChild(new Slider('MASTER', 100, 25, state.masterVolume, (val) => root.onChildAction('SET_VOLUME', val)));

    const modeBtn = new Button(state.isPlaylistMode ? 'MODE: SONG' : 'MODE: PAT', 90, 45, undefined, { type: 'TOGGLE_PLAYLIST_MODE' });
    toolbar.addChild(new Spacer(10, 1));
    toolbar.addChild(modeBtn);

    const rightControlsW = 380; // Slightly increased to be safe
    const leftControlsW = 440;  // Sum of Play, Tempo, Master, Mode + spacers
    const currentLogicalW = 1020; // Target logical resolution
    const spacerW = Math.max(10, currentLogicalW - leftControlsW - rightControlsW - 40);
    toolbar.addChild(new Spacer(spacerW, 1));

    const rightStack = new StackPanel('horizontal', 10);
    rightStack.alignItems = 'center';
    toolbar.addChild(rightStack);
    
    const genreBtn = new Button('', 80, 45, () => {
        currentGenreIndex = (currentGenreIndex + 1) % PRESETS.length;
        const preset = PRESETS[currentGenreIndex];
        state.bpm = preset.bpm; state.genreName = preset.name;
        const pattern = state.patterns[state.currentPatternIndex];
        preset.pattern.forEach((steps, i) => {
            const track = pattern.tracks[i];
            if (track) {
                track.steps = steps.map(s => ({...s}));
                if (preset.volumes) track.volume = preset.volumes[i];
                if (preset.cutoffs) track.cutoff = preset.cutoffs[i];
                if (preset.distortions) track.distortionAmount = preset.distortions[i];
            }
        });
        saveLocal();
    });
    const oldGenreRender = genreBtn.render.bind(genreBtn);
    genreBtn.render = (ctx, theme) => {
        oldGenreRender(ctx, theme); // Ne dessine plus que le cadre car label=""
        ctx.fillStyle = theme.text; ctx.font = 'bold 9px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText('GENRE', genreBtn.absolutePosition.x + 40, genreBtn.absolutePosition.y + 13);
        ctx.font = 'bold 11px Arial';
        ctx.fillText(state.genreName || 'NONE', genreBtn.absolutePosition.x + 40, genreBtn.absolutePosition.y + 30);
    };
    rightStack.addChild(genreBtn);

    rightStack.addChild(new Button('SAV', 50, 45, undefined, { type: 'SAVE_PROJECT' }));
    rightStack.addChild(new Button('EXP', 50, 45, () => {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(getProjectData(), null, 2)], { type: 'application/json' }));
        a.download = `fl-90s-v1.2-${Date.now()}.json`; a.click();
    }));
    rightStack.addChild(new Button('IMP', 50, 45, () => {
        const input = document.createElement('input'); input.type = 'file'; input.accept = '.json';
        input.onchange = (e: Event) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) {
                const reader = new FileReader(); reader.onload = (re) => {
                    if (re.target?.result) loadProjectData(JSON.parse(re.target.result as string));
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }));

    const skinBtn = new Button('', 80, 45, () => {
        currentThemeIndex = (currentThemeIndex + 1) % THEMES.length;
        renderer.setTheme(THEMES[currentThemeIndex]);
        rebuildUI();
    });
    const oldSkinRender = skinBtn.render.bind(skinBtn);
    skinBtn.render = (ctx, theme) => {
        oldSkinRender(ctx, theme); // Ne dessine plus que le cadre car label=""
        ctx.fillStyle = theme.text; ctx.font = 'bold 9px "Courier New", monospace'; ctx.textAlign = 'center';
        ctx.fillText('SKIN', skinBtn.absolutePosition.x + 40, skinBtn.absolutePosition.y + 13);
        ctx.font = 'bold 11px Arial';
        ctx.fillText(theme.name, skinBtn.absolutePosition.x + 40, skinBtn.absolutePosition.y + 30);
    };
    rightStack.addChild(skinBtn);

    // 2. PAGE SELECTOR & PLAYLIST
    const pageRow = new StackPanel('horizontal', 10);
    pageRow.alignItems = 'center';
    mainStack.addChild(pageRow);
    const pLabel = new Button('PAGE / PATTERN:', 100, 25); pLabel.fontSize = 'bold 9px Arial';
    pageRow.addChild(pLabel);
    const patternPages = new StackPanel('horizontal', 5);
    pageRow.addChild(patternPages);
    for (let i = 0; i < 8; i++) {
        const btn = new Button(`${i + 1}`, 30, 25, undefined, { type: 'CHANGE_PATTERN', data: i });
        btn.isPressed = state.currentPatternIndex === i;
        patternPages.addChild(btn);
    }
    pageRow.addChild(new Button('COPY', 50, 25, () => { clipboardPattern = JSON.parse(JSON.stringify(state.patterns[state.currentPatternIndex])); }));
    pageRow.addChild(new Button('PASTE', 50, 25, () => {
        if (clipboardPattern) {
            const curP = state.patterns[state.currentPatternIndex];
            clipboardPattern.tracks.forEach((sourceT, i) => {
                if (curP.tracks[i]) {
                    curP.tracks[i].steps = sourceT.steps.map(st => ({...st}));
                    curP.tracks[i].volume = sourceT.volume;
                    curP.tracks[i].cutoff = sourceT.cutoff;
                    curP.tracks[i].distortionAmount = sourceT.distortionAmount;
                    curP.tracks[i].muted = sourceT.muted;
                }
            });
            saveLocal();
        }
    }));

    pageRow.addChild(new Spacer(10, 1));
    const playLabel = new Button('SONG PLAYLIST:', 100, 25); playLabel.fontSize = 'bold 8px Arial';
    pageRow.addChild(playLabel);

    const playlistItems = new StackPanel('horizontal', 5);
    pageRow.addChild(playlistItems);

    state.playlist.forEach((pIdx, i) => {
        const pBtn = new Button(`${pIdx + 1}`, 20, 25, undefined, { type: 'REMOVE_FROM_PLAYLIST', data: i });
        if (state.isPlaylistMode && state.playlistPointer === i) {
            pBtn.render = (ctx, theme) => {
                Graphics.drawBevelRect(ctx, theme, pBtn.absolutePosition.x, pBtn.absolutePosition.y, 20, 25, true);
                ctx.fillStyle = '#00FF00';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(`${pIdx + 1}`, pBtn.absolutePosition.x + 10, pBtn.absolutePosition.y + 12.5);
                ctx.textBaseline = 'alphabetic';
            };
        }
        playlistItems.addChild(pBtn);
    });

    pageRow.addChild(new Button('ADD', 35, 25, undefined, { type: 'ADD_TO_PLAYLIST' }));
    pageRow.addChild(new Button('CLR', 35, 25, undefined, { type: 'CLEAR_PLAYLIST' }));

    // 3. GRID AREA
    const gridStack = new StackPanel('vertical', 4);
    mainStack.addChild(gridStack);

    const headerRow = new StackPanel('horizontal', 0);
    headerRow.alignItems = 'center';
    gridStack.addChild(headerRow);
    // Calculations for centers: Vol(44), Cut(78), Dst(112)
    headerRow.addChild(new Spacer(32, 10)); // 10 + 12 + 10 = 32 (starts at Vol knob start)
    const volL = new Button('VOL', 24, 10); volL.fontSize = 'bold 7px Arial'; headerRow.addChild(volL);
    headerRow.addChild(new Spacer(10, 1));
    const cutL = new Button('CUT', 24, 10); cutL.fontSize = 'bold 7px Arial'; headerRow.addChild(cutL);
    headerRow.addChild(new Spacer(10, 1));
    const dstL = new Button('DST', 24, 10); dstL.fontSize = 'bold 7px Arial'; headerRow.addChild(dstL);
    headerRow.addChild(new Spacer(135, 10)); 

    const ledRow = new StackPanel('horizontal', GRID_CONFIG.gutter);
    ledRow.alignItems = 'center';
    gridStack.addChild(ledRow);
    ledRow.addChild(new Spacer(GRID_CONFIG.labelWidth, 10)); 
    const currentPattern = state.patterns[state.currentPatternIndex];
    currentPattern.tracks[0].steps.forEach((_, i) => {
        const ledContainer = new StackPanel('vertical', 0);
        ledContainer.width = GRID_CONFIG.buttonWidth;
        ledContainer.height = 10;
        ledContainer.alignItems = 'center';
        ledContainer.addChild(new LED(() => state.currentStep === i, { type: 'JUMP_TRANSPORT', data: i }));
        ledRow.addChild(ledContainer);
    });

    currentPattern.tracks.forEach((track, rowIndex) => {
        const trackRow = new StackPanel('horizontal', 0);
        trackRow.height = GRID_CONFIG.buttonHeight;
        trackRow.alignItems = 'center';
        gridStack.addChild(trackRow);

        const controlBlock = new StackPanel('horizontal', 0);
        controlBlock.width = GRID_CONFIG.labelWidth;
        controlBlock.height = GRID_CONFIG.buttonHeight;
        controlBlock.alignItems = 'center';
        trackRow.addChild(controlBlock);

        const muteBtn = new Button('', 12, 12, undefined, { type: 'TOGGLE_MUTE', data: rowIndex });
        const oldMuteRender = muteBtn.render.bind(muteBtn);
        muteBtn.render = (ctx, theme) => {
            oldMuteRender(ctx, theme);
            ctx.fillStyle = track.muted ? '#660000' : '#00FF00';
            ctx.fillRect(muteBtn.absolutePosition.x + 2, muteBtn.absolutePosition.y + 2, 8, 8);
        };
        controlBlock.addChild(new Spacer(10, 1)); 
        controlBlock.addChild(muteBtn);
        controlBlock.addChild(new Spacer(10, 1));
        controlBlock.addChild(new Knob('', 12, track.volume, 0, 1, (v) => root.onChildAction('SET_TRACK_VOLUME', { trackIndex: rowIndex, value: v })));
        controlBlock.addChild(new Spacer(10, 1));
        controlBlock.addChild(new Knob('', 12, track.cutoff, 0, 1, (v) => root.onChildAction('SET_TRACK_CUTOFF', { trackIndex: rowIndex, value: v })));
        controlBlock.addChild(new Spacer(10, 1));
        controlBlock.addChild(new Knob('', 12, track.distortionAmount, 0, 1, (v) => root.onChildAction('SET_TRACK_DISTORTION', { trackIndex: rowIndex, value: v })));
        
        controlBlock.addChild(new Spacer(15, 1)); 

        const infoStack = new StackPanel('vertical', 2);
        infoStack.width = 100;
        infoStack.height = GRID_CONFIG.buttonHeight;
        infoStack.alignItems = 'center';
        controlBlock.addChild(infoStack);
        const nameBtn = new Button(track.name.toUpperCase(), 100, 18); nameBtn.fontSize = '9px "Courier New"';
        infoStack.addChild(nameBtn);

        const subControls = new StackPanel('horizontal', 5);
        infoStack.addChild(subControls);

        const editBtn = new Button('EDIT', 47, 14, undefined, { type: 'EDIT_TRACK', data: rowIndex });
        editBtn.fontSize = '8px Arial';
        subControls.addChild(editBtn);

        const typeBtn = new Button(`[${track.type.toUpperCase()}]`, 47, 14, undefined, { type: 'NEXT_INSTRUMENT_TYPE', data: rowIndex });
        typeBtn.fontSize = '7px Arial';
        subControls.addChild(typeBtn);

        controlBlock.addChild(new Spacer(20, 1)); 

        const stepsRow = new StackPanel('horizontal', GRID_CONFIG.gutter);
        stepsRow.alignItems = 'center';
        trackRow.addChild(stepsRow);
        track.steps.forEach((step, colIndex) => {
            const stepBtn = new StepButton(step, rowIndex, colIndex);
            stepBtn.isPlaying = () => state.isPlaying && state.currentStep === colIndex;
            stepsRow.addChild(stepBtn);
        });

        if (rowIndex >= 4) {
            trackRow.addChild(new Spacer(10, 1));
            trackRow.addChild(new Button('DEL', 30, 15, () => {
                state.patterns.forEach(p => p.tracks.splice(rowIndex, 1));
                audio.rebuildAudioGraph(); rebuildUI(); saveLocal();
            }));
        }
    });

    if (currentPattern.tracks.length < 8) {
        mainStack.addChild(new Button('+ ADD TRACK', 120, 25, () => {
            state.patterns.forEach(p => p.tracks.push(createTrack(`${Date.now()}`, `Extra ${p.tracks.length + 1}`, 'kick')));
            audio.rebuildAudioGraph(); saveLocal();
        }));
    }

    if (state.editingTrackIndex !== undefined) {
        const track = currentPattern.tracks[state.editingTrackIndex];
        const mPos = state.modalPos || { x: 100, y: 100 };
        const modal = new Modal(800, 500, mPos.x, mPos.y);
        modal.title = `PIANO ROLL - ${track.name} [${track.type.toUpperCase()}]`;
        
        const pianoRoll = new PianoRoll(track, state, () => saveLocal(), () => state.currentStep);
        pianoRoll.y = 30; 
        pianoRoll.x = 10;
        modal.contentPanel.addChild(pianoRoll);
        
        const closeBtn = new Button('CLOSE [X]', 65, 14, undefined, { type: 'CLOSE_MODAL' });
        closeBtn.x = 730; closeBtn.y = 7;
        closeBtn.fontSize = 'bold 8px Arial';
        modal.contentPanel.addChild(closeBtn);
        
        root.addChild(modal);
    }

    renderer.resize();
}

const saved = localStorage.getItem('fl_90s_v1.1_save');
if (saved) { try { loadProjectData(JSON.parse(saved)); } catch(e) { rebuildUI(); } }
else { rebuildUI(); }

window.addEventListener('resize', () => renderer.resize());
window.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); state.isPlaying ? audio.stop() : audio.start(); rebuildUI(); } });

canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / renderer.currentScale;
    const y = (e.clientY - rect.top) / renderer.currentScale;
    
    // Check if we hit the modal title bar first for dragging
    const modal = root.children.find(c => c instanceof Modal) as Modal | undefined;
    if (modal) {
        // Priority to buttons INSIDE the modal first
        if (modal.contentPanel.dispatchMouseDown(x, y) || modal.contentPanel.dispatchClick(x, y)) {
            rebuildUI();
            return;
        }

        if (modal.isTitleBarHit(x, y)) {
            isDraggingModal = true;
            dragOffset.x = x - (state.modalPos?.x || 100);
            dragOffset.y = y - (state.modalPos?.y || 100);
            return;
        }
    }

    if (renderer.rootElement?.dispatchMouseDown(x, y)) {
        rebuildUI();
    } else if (renderer.rootElement?.dispatchClick(x, y)) { 
        rebuildUI(); 
    } else { 
        if (!state.isPlaying && audio.getContext().state === 'suspended') audio.getContext().resume(); 
    }
});

canvas.addEventListener('mouseup', () => {
    isDraggingModal = false;
    // Finalize drawing note if any
    if (renderer.rootElement?.dispatchMouseUp(0, 0)) { // Coordinates don't matter for finalize
        rebuildUI();
    }
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / renderer.currentScale;
    const y = (e.clientY - rect.top) / renderer.currentScale;
    
    if (isDraggingModal && state.modalPos) {
        state.modalPos.x = x - dragOffset.x;
        state.modalPos.y = y - dragOffset.y;
        
        // Clamping
        state.modalPos.x = Math.max(0, Math.min(1020 - 800, state.modalPos.x));
        state.modalPos.y = Math.max(0, Math.min(700 - 500, state.modalPos.y));
        
        // Update existing modal object directly if found
        const modal = root.children.find(c => c instanceof Modal) as Modal | undefined;
        if (modal) {
            modal.contentPanel.x = state.modalPos.x;
            modal.contentPanel.y = state.modalPos.y;
            modal.contentPanel.markDirty();
        }
        return; 
    }

    // Handle note drawing feedback - still needs rebuild for now as notes are dynamic
    if (state.drawingNote) {
        if (renderer.rootElement?.dispatchMouseMove(x, y)) {
            rebuildUI();
        }
        return;
    }

    const element = renderer.rootElement?.findElementAt(x, y);
    if (element && element.interactive) canvas.style.cursor = 'pointer';
    else canvas.style.cursor = 'default';
});

canvas.addEventListener('wheel', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / renderer.currentScale;
    const y = (e.clientY - rect.top) / renderer.currentScale;
    e.preventDefault();
    if (renderer.rootElement?.dispatchWheel(x, y, e.deltaY)) rebuildUI();
}, { passive: false });

function loop() { renderer.render(state); requestAnimationFrame(loop); }
loop();
