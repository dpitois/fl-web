import { AudioEngine } from './AudioEngine';
import { CanvasRenderer } from './CanvasRenderer';
import { WIN95_THEME, THEMES, GRID_CONFIG, INITIAL_BPM } from '@constants';
import { PRESETS } from './presets';
import type { SequencerState, ProjectData, Step, Track, InstrumentType, Pattern } from '@types';

import { Panel } from './ui/containers/Panel';
import { StackPanel } from './ui/containers/StackPanel';
import { Button } from './ui/components/Button';
import { Knob } from './ui/components/Knob';
import { Slider } from './ui/components/Slider';
import { StepButton } from './ui/components/StepButton';
import { LED } from './ui/components/LED';
import { Spacer } from './ui/components/Spacer';

// --- HELPERS ---
const s = (active: boolean, pitch: number = 0): Step => ({ active, pitch });
const createTrack = (id: string, name: string, type: InstrumentType): Track => ({
  id, name, type, steps: Array(16).fill(0).map(() => s(false)), volume: 0.7, muted: false, cutoff: 1, distortionAmount: 0
});
const createEmptyPattern = (name: string, trackCount: number = 4): Pattern => {
    const types: InstrumentType[] = ['kick', 'snare', 'hihat', 'bass', 'kick', 'snare', 'hihat', 'bass'];
    return { name, tracks: Array(trackCount).fill(0).map((_, i) => createTrack(`${Date.now()}-${i}`, `Track ${i+1}`, types[i])) };
};

// --- STATE ---
const state: SequencerState & { genreName?: string } = {
  bpm: INITIAL_BPM, isPlaying: false, currentStep: 0, currentPatternIndex: 0,
  patterns: Array(8).fill(0).map((_, i) => createEmptyPattern(`Pattern ${i+1}`)),
  genreName: 'INIT', masterVolume: 0.7,
};

// --- AUDIO & RENDERER ---
const canvas = document.getElementById('app-canvas') as HTMLCanvasElement;
const renderer = new CanvasRenderer(canvas, WIN95_THEME);
const audio = new AudioEngine(state);

audio.onStepChange = () => {
    rebuildUI();
};

// --- PERSISTENCE ---
const getProjectData = (): ProjectData => ({
  version: '1.1', bpm: state.bpm, genreName: state.genreName || 'CUSTOM', currentPatternIndex: state.currentPatternIndex,
  patterns: state.patterns.map(p => ({ ...p, tracks: p.tracks.map(t => ({ ...t, steps: t.steps.map(st => ({...st})) })) })),
  masterVolume: state.masterVolume
});
const saveLocal = () => {
    localStorage.setItem('fl_90s_v1.1_save', JSON.stringify(getProjectData()));
    rebuildUI();
};
const loadProjectData = (data: ProjectData) => {
  state.bpm = data.bpm; state.genreName = data.genreName; state.currentPatternIndex = data.currentPatternIndex ?? 0; state.masterVolume = data.masterVolume ?? 0.7;
  if (data.patterns) state.patterns = data.patterns.map(p => ({ ...p, tracks: p.tracks.map(t => ({ ...t, steps: t.steps.map(st => (typeof st === 'boolean' ? { active: st, pitch: 0 } : { ...st })) })) }));
  audio.rebuildAudioGraph();
  rebuildUI();
};

// --- UI TREE ---
let currentThemeIndex = 0;
let currentGenreIndex = -1;
let clipboardPattern: Pattern | null = null;

const root = new Panel({ x: 5, y: 5 });
renderer.rootElement = root;

function rebuildUI() {
    root.children = [];
    const mainStack = new StackPanel('vertical', 15);
    mainStack.x = 10; mainStack.y = 10;
    root.addChild(mainStack);

    // 1. TOOLBAR
    const toolbar = new StackPanel('horizontal', 10);
    toolbar.alignItems = 'center';
    mainStack.addChild(toolbar);

    const playBtn = new Button(state.isPlaying ? 'STOP' : 'PLAY', 80, 45, () => {
        state.isPlaying ? audio.stop() : audio.start();
        rebuildUI();
    });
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
    tempoBox.addChild(new Knob('TEMPO', 14, state.bpm, 40, 250, (val) => { state.bpm = Math.round(val); saveLocal(); }));

    toolbar.addChild(new Slider('MASTER', 100, 25, state.masterVolume, (val) => { state.masterVolume = val; saveLocal(); }));

    const rightControlsW = 350;
    const currentLogicalW = (canvas.width / renderer.currentScale);
    const spacerW = Math.max(10, currentLogicalW - 350 - rightControlsW - 50);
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

    rightStack.addChild(new Button('SAV', 50, 45, () => saveLocal()));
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

    // 2. PAGE SELECTOR
    const pageRow = new StackPanel('horizontal', 10);
    pageRow.alignItems = 'center';
    mainStack.addChild(pageRow);
    const pLabel = new Button('PAGE / PATTERN:', 100, 25); pLabel.fontSize = 'bold 9px Arial';
    pageRow.addChild(pLabel);
    const patternPages = new StackPanel('horizontal', 5);
    pageRow.addChild(patternPages);
    for (let i = 0; i < 8; i++) {
        const btn = new Button(`${i + 1}`, 30, 25, () => { state.currentPatternIndex = i; rebuildUI(); saveLocal(); });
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

    // 3. GRID AREA
    const gridStack = new StackPanel('vertical', 4);
    mainStack.addChild(gridStack);

    const headerRow = new StackPanel('horizontal', 0);
    headerRow.alignItems = 'center';
    gridStack.addChild(headerRow);
    headerRow.addChild(new Spacer(45, 10)); 
    const volL = new Button('VOL', 35, 10); volL.fontSize = 'bold 7px Arial'; headerRow.addChild(volL);
    const cutL = new Button('CUT', 35, 10); cutL.fontSize = 'bold 7px Arial'; headerRow.addChild(cutL);
    const dstL = new Button('DST', 35, 10); dstL.fontSize = 'bold 7px Arial'; headerRow.addChild(dstL);
    headerRow.addChild(new Spacer(100, 10)); 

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
        ledContainer.addChild(new LED(state.currentStep === i));
        ledRow.addChild(ledContainer);
    });

    currentPattern.tracks.forEach((track, rowIndex) => {
        const trackRow = new StackPanel('horizontal', 0);
        trackRow.height = GRID_CONFIG.buttonHeight;
        trackRow.alignItems = 'center';
        gridStack.addChild(trackRow);

        const controlBlock = new StackPanel('horizontal', 5);
        controlBlock.width = GRID_CONFIG.labelWidth;
        controlBlock.height = GRID_CONFIG.buttonHeight;
        controlBlock.alignItems = 'center';
        trackRow.addChild(controlBlock);

        const muteBtn = new Button('', 12, 12, () => { track.muted = !track.muted; rebuildUI(); saveLocal(); });
        const oldMuteRender = muteBtn.render.bind(muteBtn);
        muteBtn.render = (ctx, theme) => {
            oldMuteRender(ctx, theme);
            ctx.fillStyle = track.muted ? '#660000' : '#00FF00';
            ctx.fillRect(muteBtn.absolutePosition.x + 2, muteBtn.absolutePosition.y + 2, 8, 8);
        };
        controlBlock.addChild(new Spacer(5, 1)); 
        controlBlock.addChild(muteBtn);
        controlBlock.addChild(new Spacer(5, 1));
        controlBlock.addChild(new Knob('', 12, track.volume, 0, 1, (v) => { track.volume = v; saveLocal(); }));
        controlBlock.addChild(new Spacer(5, 1));
        controlBlock.addChild(new Knob('', 12, track.cutoff, 0, 1, (v) => { track.cutoff = v; saveLocal(); }));
        controlBlock.addChild(new Spacer(5, 1));
        controlBlock.addChild(new Knob('', 12, track.distortionAmount, 0, 1, (v) => { track.distortionAmount = v; saveLocal(); }));
        controlBlock.addChild(new Spacer(10, 1));

        const infoStack = new StackPanel('vertical', 2);
        infoStack.width = 100;
        infoStack.height = GRID_CONFIG.buttonHeight;
        infoStack.alignItems = 'center';
        controlBlock.addChild(infoStack);
        const nameBtn = new Button(track.name.toUpperCase(), 100, 15); nameBtn.fontSize = '9px "Courier New"';
        infoStack.addChild(nameBtn);
        const typeBtn = new Button(`[${track.type.toUpperCase()}]`, 100, 12, () => {
            const types: InstrumentType[] = ['kick', 'snare', 'hihat', 'bass'];
            track.type = types[(types.indexOf(track.type) + 1) % types.length];
            state.patterns.forEach(p => { if (p.tracks[rowIndex]) p.tracks[rowIndex].type = track.type; });
            audio.rebuildAudioGraph(); rebuildUI(); saveLocal();
        });
        typeBtn.fontSize = '8px Arial';
        infoStack.addChild(typeBtn);

        const stepsRow = new StackPanel('horizontal', GRID_CONFIG.gutter);
        stepsRow.alignItems = 'center';
        trackRow.addChild(stepsRow);
        track.steps.forEach((step, colIndex) => {
            const stepBtn = new StepButton(step, () => { step.active = !step.active; saveLocal(); }, (delta) => {
                step.pitch = Math.max(-24, Math.min(24, step.pitch + delta));
                saveLocal();
            });
            stepBtn.isPlaying = state.isPlaying && state.currentStep === colIndex;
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
    if (renderer.rootElement?.dispatchClick(x, y)) { rebuildUI(); } 
    else { if (!state.isPlaying && audio.getContext().state === 'suspended') audio.getContext().resume(); }
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / renderer.currentScale;
    const y = (e.clientY - rect.top) / renderer.currentScale;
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
