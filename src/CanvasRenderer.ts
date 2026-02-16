import type { Theme, SequencerState } from '@types';
import { GRID_CONFIG } from '@constants';

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: Theme;
  public currentScale: number = 1;

  constructor(canvas: HTMLCanvasElement, theme: Theme) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2D context');
    this.ctx = context;
    this.theme = theme;
    this.resize();
  }

  public setTheme(theme: any) {
    this.theme = theme;
  }

  public resize() {
    // Largeur : Label area (220) + Steps (16 * 44 = 704) + DEL button (50) + padding
    const logicalWidth = 1020; 
    const logicalHeight = (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter) * 8 + 240;
    
    const scaleX = window.innerWidth / logicalWidth;
    const scaleY = window.innerHeight / logicalHeight;
    let scale = Math.min(scaleX, scaleY);

    const maxWidth = 1250;
    if (logicalWidth * scale > maxWidth) scale = maxWidth / logicalWidth;

    this.currentScale = scale;
    this.canvas.width = logicalWidth * this.currentScale;
    this.canvas.height = logicalHeight * this.currentScale;
  }

  public clear() {
    this.ctx.fillStyle = this.theme.bg;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private drawBevelRect(x: number, y: number, w: number, h: number, inset: boolean = false) {
    const light = inset ? this.theme.panelBevelDark : this.theme.panelBevelLight;
    const dark = inset ? this.theme.panelBevelLight : this.theme.panelBevelDark;
    this.ctx.fillStyle = this.theme.panelBg;
    this.ctx.fillRect(x, y, w, h);
    this.ctx.lineWidth = 2;
    this.ctx.strokeStyle = light;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + h); this.ctx.lineTo(x, y); this.ctx.lineTo(x + w, y);
    this.ctx.stroke();
    this.ctx.strokeStyle = dark;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + h); this.ctx.lineTo(x + w, y + h); this.ctx.lineTo(x + w, y);
    this.ctx.stroke();
  }

  private drawStepButton(x: number, y: number, step: any, playing: boolean) {
    const w = GRID_CONFIG.buttonWidth;
    const h = GRID_CONFIG.buttonHeight;
    this.ctx.fillStyle = step.active ? this.theme.stepActive : this.theme.stepInactive;
    this.ctx.fillRect(x, y, w, h);
    const light = step.active ? '#FF9966' : this.theme.stepBevelLight;
    const dark = step.active ? '#993300' : this.theme.stepBevelDark;
    this.ctx.lineWidth = 2;
    this.ctx.strokeStyle = light;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + h); this.ctx.lineTo(x, y); this.ctx.lineTo(x + w, y);
    this.ctx.stroke();
    this.ctx.strokeStyle = dark;
    this.ctx.beginPath();
    this.ctx.moveTo(x, y + h); this.ctx.lineTo(x + w, y + h); this.ctx.lineTo(x + w, y);
    this.ctx.stroke();
    if (step.active && step.pitch !== 0) {
        this.ctx.fillStyle = 'rgba(0,0,0,0.5)';
        this.ctx.font = 'bold 9px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText((step.pitch > 0 ? '+' : '') + step.pitch, x + w/2, y + h/2 + 4);
    }
    if (playing) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.fillRect(x, y, w, h);
    }
  }

  private drawKnob(x: number, y: number, radius: number, value: number, min: number, max: number, label: string) {
    const startAngle = 0.75 * Math.PI;
    const endAngle = 2.25 * Math.PI;
    const currentAngle = startAngle + (endAngle - startAngle) * ((value - min) / (max - min));
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
    this.ctx.fillStyle = this.theme.panelBevelDark;
    this.ctx.fill();
    this.ctx.strokeStyle = this.theme.panelBevelLight;
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius - 2, 0, 2 * Math.PI);
    this.ctx.fillStyle = this.theme.panelBg;
    this.ctx.fill();
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
    this.ctx.lineTo(x + Math.cos(currentAngle) * (radius - 5), y + Math.sin(currentAngle) * (radius - 5));
    this.ctx.strokeStyle = this.theme.stepActive;
    this.ctx.lineWidth = 3;
    this.ctx.lineCap = 'round';
    this.ctx.stroke();
    if (label) {
        this.ctx.fillStyle = this.theme.text;
        this.ctx.font = 'bold 9px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(label, x, y + radius + 12);
    }
  }

  private drawSlider(x: number, y: number, w: number, h: number, value: number, label: string) {
    this.drawBevelRect(x, y + h / 2 - 4, w, 8, true);
    const handleW = 12;
    const handlePos = x + (w - handleW) * value;
    this.drawBevelRect(handlePos, y, handleW, h);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 9px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(label, x + w / 2, y + h + 12);
  }

  public render(state: SequencerState) {
    this.clear();
    this.ctx.save();
    this.ctx.scale(this.currentScale, this.currentScale);
    const logicalWidth = this.canvas.width / this.currentScale;
    const logicalHeight = this.canvas.height / this.currentScale;
    this.drawBevelRect(5, 5, logicalWidth - 10, logicalHeight - 10);

    // --- TOOLBAR Row 1 ---
    let currX = 15;
    const toolbarY = 15;
    this.drawBevelRect(currX, toolbarY, 80, 45, state.isPlaying);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 14px "Courier New", monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(state.isPlaying ? 'STOP' : 'PLAY', currX + 40, toolbarY + 28);
    currX += 90;
    this.drawBevelRect(currX, toolbarY, 60, 45, true);
    this.ctx.fillStyle = '#FF0000';
    this.ctx.font = 'bold 18px "Courier New", monospace';
    this.ctx.fillText(`${state.bpm}`, currX + 30, toolbarY + 30);
    currX += 70;
    this.drawKnob(currX + 15, toolbarY + 18, 14, state.bpm, 40, 250, 'TEMPO');
    currX += 45;
    this.drawSlider(currX, toolbarY + 10, 100, 25, state.masterVolume, 'MASTER');
    
    // Right side buttons
    const rightSideW = 350; 
    currX = logicalWidth - rightSideW - 15;
    const genreW = 80;
    this.drawBevelRect(currX, toolbarY, genreW, 45);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 9px "Courier New", monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('GENRE', currX + genreW / 2, toolbarY + 13);
    this.ctx.font = 'bold 11px Arial';
    this.ctx.fillText((state as any).genreName || 'NONE', currX + genreW / 2, toolbarY + 30);
    currX += genreW + 10;
    ['SAV', 'EXP', 'IMP'].forEach(label => {
        this.drawBevelRect(currX, toolbarY, 50, 45);
        this.ctx.fillStyle = this.theme.text;
        this.ctx.font = 'bold 11px Arial';
        this.ctx.fillText(label, currX + 25, toolbarY + 28);
        currX += 60;
    });
    this.drawBevelRect(currX, toolbarY, 80, 45);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 9px "Courier New", monospace';
    this.ctx.fillText('SKIN', currX + 40, toolbarY + 13);
    this.ctx.font = 'bold 11px Arial';
    this.ctx.fillText(this.theme.name, currX + 40, toolbarY + 30);

    // --- TOOLBAR Row 2 (Pages) ---
    const pageY = 75;
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 10px Arial';
    this.ctx.textAlign = 'left';
    this.ctx.fillText('PAGE / PATTERN:', 15, pageY + 15);
    for (let i = 0; i < 8; i++) {
        const px = 120 + i * 35;
        this.drawBevelRect(px, pageY, 30, 25, state.currentPatternIndex === i);
        this.ctx.fillStyle = (state.currentPatternIndex === i) ? this.theme.stepActive : this.theme.text;
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`${i + 1}`, px + 15, pageY + 17);
    }

    // Copy / Paste Buttons
    const cpX = 410;
    this.drawBevelRect(cpX, pageY, 50, 25);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 10px Arial';
    this.ctx.fillText('COPY', cpX + 25, pageY + 17);

    const psX = 470;
    this.drawBevelRect(psX, pageY, 50, 25);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.fillText('PASTE', psX + 25, pageY + 17);

    // --- TRACKS ---
    const gridOffsetY = GRID_CONFIG.gridOffsetY;
    const playheadY = gridOffsetY - 30;
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 8px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('VOL', 60, playheadY + 12);
    this.ctx.fillText('CUT', 95, playheadY + 12);
    this.ctx.fillText('DST', 130, playheadY + 12);

    const currentPattern = state.patterns[state.currentPatternIndex];
    currentPattern.tracks[0].steps.forEach((_, i) => {
      const x = GRID_CONFIG.labelWidth + i * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter) + (GRID_CONFIG.buttonWidth / 2) - 4;
      this.ctx.fillStyle = this.theme.panelBevelDark;
      this.ctx.fillRect(x - 1, playheadY - 1, 10, 10);
      this.ctx.fillStyle = (state.currentStep === i) ? '#FF0000' : '#440000';
      this.ctx.fillRect(x, playheadY, 8, 8);
    });

    currentPattern.tracks.forEach((track, rowIndex) => {
      const y = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
      this.drawBevelRect(20, y + 11, 12, 12, track.muted);
      this.ctx.fillStyle = track.muted ? '#660000' : '#00FF00';
      this.ctx.fillRect(22, y + 13, 8, 8);
      this.drawKnob(60, y + 17, 12, track.volume, 0, 1, '');
      this.drawKnob(95, y + 17, 12, track.cutoff, 0, 1, '');
      this.drawKnob(130, y + 17, 12, track.distortionAmount, 0, 1, '');
      this.ctx.font = 'bold 10px "Courier New", monospace';
      this.ctx.textAlign = 'right';
      this.ctx.fillStyle = track.muted ? '#666666' : this.theme.text;
      this.ctx.fillText(track.name.toUpperCase(), GRID_CONFIG.labelWidth - 15, y + 15);
      this.ctx.font = '9px Arial';
      this.ctx.fillText(`[${track.type.toUpperCase()}]`, GRID_CONFIG.labelWidth - 15, y + 28);

      track.steps.forEach((step, colIndex) => {
        const x = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
        const originalInactive = this.theme.stepInactive;
        if (Math.floor(colIndex / 4) % 2 === 1 && !step.active) this.theme.stepInactive = '#2A2A2A';
        this.drawStepButton(x, y, step, state.isPlaying && state.currentStep === colIndex);
        this.theme.stepInactive = originalInactive;
      });

      if (rowIndex >= 4) {
          const delX = GRID_CONFIG.labelWidth + 16 * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter) + 10;
          this.drawBevelRect(delX, y + 11, 30, 15);
          this.ctx.fillStyle = '#CC0000';
          this.ctx.font = 'bold 9px Arial';
          this.ctx.textAlign = 'center';
          this.ctx.fillText('DEL', delX + 15, y + 22);
      }
    });

    if (currentPattern.tracks.length < 8) {
        const addY = gridOffsetY + currentPattern.tracks.length * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter) + 15;
        this.drawBevelRect(20, addY, 120, 25);
        this.ctx.fillStyle = this.theme.text;
        this.ctx.font = 'bold 10px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('+ ADD TRACK', 80, addY + 17);
    }
    this.ctx.restore();
  }
}
