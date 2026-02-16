import type { Theme, SequencerState } from '@types';
import { GRID_CONFIG } from '@constants';

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: Theme;

  constructor(canvas: HTMLCanvasElement, theme: Theme) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2D context');
    this.ctx = context;
    this.theme = theme;

    this.resize();
  }

  public resize() {
    const width = GRID_CONFIG.labelWidth + (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter) * GRID_CONFIG.steps + 20;
    const height = (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter) * GRID_CONFIG.rows + 40;
    
    this.canvas.width = width;
    this.canvas.height = height;
  }

  public clear() {
    this.ctx.fillStyle = this.theme.bg;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private drawBevelRect(x: number, y: number, w: number, h: number, inset: boolean = false) {
    const light = inset ? this.theme.panelBevelDark : this.theme.panelBevelLight;
    const dark = inset ? this.theme.panelBevelLight : this.theme.panelBevelDark;

    // Background
    this.ctx.fillStyle = this.theme.panelBg;
    this.ctx.fillRect(x, y, w, h);

    // Edges
    this.ctx.lineWidth = 2;
    
    // Top & Left
    this.ctx.strokeStyle = light;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + h);
    this.ctx.lineTo(x, y);
    this.ctx.lineTo(x + w, y);
    this.ctx.stroke();

    // Bottom & Right
    this.ctx.strokeStyle = dark;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + h);
    this.ctx.lineTo(x + w, y + h);
    this.ctx.lineTo(x + w, y);
    this.ctx.stroke();
  }

  private drawStepButton(x: number, y: number, active: boolean, playing: boolean) {
    const w = GRID_CONFIG.buttonWidth;
    const h = GRID_CONFIG.buttonHeight;

    // Background based on state
    this.ctx.fillStyle = active ? this.theme.stepActive : this.theme.stepInactive;
    this.ctx.fillRect(x, y, w, h);

    // Bevel (enfoncé si playing ou si actif pour un effet "LED")
    const light = active ? '#FF9966' : this.theme.stepBevelLight;
    const dark = active ? '#993300' : this.theme.stepBevelDark;

    this.ctx.lineWidth = 2;
    
    // Top/Left
    this.ctx.strokeStyle = light;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + h);
    this.ctx.lineTo(x, y);
    this.ctx.lineTo(x + w, y);
    this.ctx.stroke();

    // Bottom/Right
    this.ctx.strokeStyle = dark;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + h);
    this.ctx.lineTo(x + w, y + h);
    this.ctx.lineTo(x + w, y);
    this.ctx.stroke();
    
    // Si playing, on ajoute une surbrillance (Playhead)
    if (playing) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.fillRect(x, y, w, h);
    }
  }

  public render(state: SequencerState) {
    this.clear();

    // Draw Main Panel
    this.drawBevelRect(5, 5, this.canvas.width - 10, this.canvas.height - 10);

    // Draw Tracks
    state.pattern.tracks.forEach((track, rowIndex) => {
      const y = 20 + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
      
      // Track Label
      this.ctx.fillStyle = this.theme.text;
      this.ctx.font = 'bold 12px "Courier New", monospace';
      this.ctx.textAlign = 'right';
      this.ctx.fillText(track.name.toUpperCase(), GRID_CONFIG.labelWidth - 10, y + 20);

      // Steps
      track.steps.forEach((active, colIndex) => {
        const x = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
        const isPlaying = state.isPlaying && state.currentStep === colIndex;
        
        this.drawStepButton(x, y, active, isPlaying);
      });
    });

    // Draw Transport Info (BPM)
    this.ctx.fillStyle = this.theme.text;
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`BPM: ${state.bpm} | STEP: ${state.currentStep + 1}`, 20, this.canvas.height - 20);
  }
}
