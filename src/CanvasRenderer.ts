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
    const logicalWidth = Math.max(850, GRID_CONFIG.labelWidth + (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter) * GRID_CONFIG.steps + 20);
    const logicalHeight = (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter) * GRID_CONFIG.rows + 160;
    
    // Calcul de l'échelle dynamique pour remplir l'écran
    const scaleX = window.innerWidth / logicalWidth;
    const scaleY = window.innerHeight / logicalHeight;
    let scale = Math.min(scaleX, scaleY);

    // Limitation de la largeur max à 1250px sur Desktop
    const maxWidth = 1250;
    if (logicalWidth * scale > maxWidth) {
      scale = maxWidth / logicalWidth;
    }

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

  private drawStepButton(x: number, y: number, step: any, playing: boolean) {
    const w = GRID_CONFIG.buttonWidth;
    const h = GRID_CONFIG.buttonHeight;
    const active = step.active;

    // Background based on state
    this.ctx.fillStyle = active ? this.theme.stepActive : this.theme.stepInactive;
    this.ctx.fillRect(x, y, w, h);

    // Bevel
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
    
    // Pitch indicator
    if (active && step.pitch !== 0) {
        this.ctx.fillStyle = 'rgba(0,0,0,0.5)';
        this.ctx.font = 'bold 9px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText((step.pitch > 0 ? '+' : '') + step.pitch, x + w/2, y + h/2 + 4);
    }

    // Si playing, on ajoute une surbrillance (Playhead)
    if (playing) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      this.ctx.fillRect(x, y, w, h);
    }
  }

  private drawKnob(x: number, y: number, radius: number, value: number, min: number, max: number, label: string) {
    const startAngle = 0.75 * Math.PI;
    const endAngle = 2.25 * Math.PI;
    const range = max - min;
    const percent = (value - min) / range;
    const currentAngle = startAngle + (endAngle - startAngle) * percent;

    // Outer circle (bevel)
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
    this.ctx.fillStyle = this.theme.panelBevelDark;
    this.ctx.fill();
    this.ctx.strokeStyle = this.theme.panelBevelLight;
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    // Inner circle (knob face)
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius - 2, 0, 2 * Math.PI);
    this.ctx.fillStyle = this.theme.panelBg;
    this.ctx.fill();

    // Indicator line
    this.ctx.beginPath();
    this.ctx.moveTo(x, y);
    this.ctx.lineTo(
      x + Math.cos(currentAngle) * (radius - 5),
      y + Math.sin(currentAngle) * (radius - 5)
    );
    this.ctx.strokeStyle = this.theme.stepActive;
    this.ctx.lineWidth = 3;
    this.ctx.lineCap = 'round';
    this.ctx.stroke();

    // Label
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 9px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(label, x, y + radius + 12);
  }

  private drawSlider(x: number, y: number, w: number, h: number, value: number, label: string) {
    // Track (inset)
    this.drawBevelRect(x, y + h / 2 - 4, w, 8, true);
    
    // Handle (bevel)
    const handleW = 12;
    const handlePos = x + (w - handleW) * value;
    this.drawBevelRect(handlePos, y, handleW, h);
    
    // Label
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

    // Draw Main Panel
    this.drawBevelRect(5, 5, logicalWidth - 10, logicalHeight - 10);

    // --- TOOLBAR (Row 1) ---
    let currX = 15;
    const toolbarY = 15;

    // 1. Play Button
    this.drawBevelRect(currX, toolbarY, 80, 45, state.isPlaying);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 14px "Courier New", monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(state.isPlaying ? 'STOP' : 'PLAY', currX + 40, toolbarY + 28);
    currX += 90;

    // 2. Tempo Display
    this.drawBevelRect(currX, toolbarY, 60, 45, true);
    this.ctx.fillStyle = '#FF0000';
    this.ctx.font = 'bold 18px "Courier New", monospace';
    this.ctx.fillText(`${state.bpm}`, currX + 30, toolbarY + 30);
    currX += 70;

    // 3. Tempo Knob
    this.drawKnob(currX + 15, toolbarY + 18, 14, state.bpm, 40, 250, 'TEMPO');
    currX += 45;

    // 4. Volume Slider
    this.drawSlider(currX, toolbarY + 10, 100, 25, state.masterVolume, 'MASTER');
    currX += 120;

    // <SPACE AUTO GROW>
    const rightSideW = 350; // Genre(80+10) + Sav(50+10) + Exp(50+10) + Imp(50+10) + Skin(80)
    currX = logicalWidth - rightSideW - 15; // Exact 15px padding from right edge

    // 5. Genre Selector
    const genreW = 80;
    this.drawBevelRect(currX, toolbarY, genreW, 45);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 9px "Courier New", monospace';
    this.ctx.textAlign = 'center'; // S'assurer de l'alignement
    this.ctx.fillText('GENRE', currX + genreW / 2, toolbarY + 13);
    this.ctx.font = 'bold 11px Arial';
    this.ctx.fillText((state as any).genreName || 'NONE', currX + genreW / 2, toolbarY + 30);
    currX += genreW + 10;

    // 6. Save Button
    this.drawBevelRect(currX, toolbarY, 50, 45);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 11px Arial';
    this.ctx.fillText('SAV', currX + 25, toolbarY + 28);
    currX += 60;

    // 7. Exp Button
    this.drawBevelRect(currX, toolbarY, 50, 45);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.fillText('EXP', currX + 25, toolbarY + 28);
    currX += 60;

    // 8. Imp Button
    this.drawBevelRect(currX, toolbarY, 50, 45);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.fillText('IMP', currX + 25, toolbarY + 28);
    currX += 60;

    // 9. Skin Selector
    const skinW = 80;
    this.drawBevelRect(currX, toolbarY, skinW, 45);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 9px "Courier New", monospace';
    this.ctx.fillText('SKIN', currX + skinW / 2, toolbarY + 13);
    this.ctx.font = 'bold 11px Arial';
    this.ctx.fillText(this.theme.name, currX + skinW / 2, toolbarY + 30);

    // --- END TOOLBAR ---
    const gridOffsetY = GRID_CONFIG.gridOffsetY;

    // Draw Playhead Indicators
    const playheadY = gridOffsetY - 20;
    
    // Labels for Track Knobs
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 8px Arial';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('VOL', 60, playheadY + 8);
    this.ctx.fillText('CUT', 95, playheadY + 8);
    this.ctx.fillText('DST', 130, playheadY + 8);

    state.pattern.tracks[0].steps.forEach((_, colIndex) => {
      const x = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter) + (GRID_CONFIG.buttonWidth / 2) - 4;
      const isActive = state.currentStep === colIndex;
      
      this.ctx.fillStyle = this.theme.panelBevelDark;
      this.ctx.fillRect(x - 1, playheadY - 1, 10, 10);
      
      this.ctx.fillStyle = isActive ? '#FF0000' : '#440000';
      this.ctx.fillRect(x, playheadY, 8, 8);
      
      if (isActive) {
          this.ctx.shadowBlur = 5;
          this.ctx.shadowColor = '#FF0000';
          this.ctx.fillRect(x + 2, playheadY + 2, 4, 4);
          this.ctx.shadowBlur = 0;
      }
    });

    state.pattern.tracks.forEach((track, rowIndex) => {
      const y = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
      
      // Mute Button (Centré verticalement dans buttonHeight=34)
      const muteX = 20;
      const muteY = y + 11;
      const muteSize = 12;
      this.drawBevelRect(muteX, muteY, muteSize, muteSize, track.muted);
      this.ctx.fillStyle = track.muted ? '#660000' : '#00FF00';
      this.ctx.fillRect(muteX + 2, muteY + 2, muteSize - 4, muteSize - 4);

      // Volume Knob (x: 60)
      this.drawKnob(60, y + 17, 12, track.volume, 0, 1, '');

      // Cutoff Knob (x: 95)
      this.drawKnob(95, y + 17, 12, track.cutoff, 0, 1, '');

      // Distortion Knob (x: 130)
      this.drawKnob(130, y + 17, 12, track.distortionAmount, 0, 1, '');

      // Track Label
      this.ctx.font = 'bold 11px "Courier New", monospace';
      this.ctx.textAlign = 'right';
      const labelColor = track.muted ? '#666666' : this.theme.text;
      this.ctx.fillStyle = labelColor;
      this.ctx.fillText(track.name.toUpperCase(), GRID_CONFIG.labelWidth - 15, y + 21);

      // Steps
      track.steps.forEach((active, colIndex) => {
        const x = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter);
        const isPlaying = state.isPlaying && state.currentStep === colIndex;
        
        // Alternance de couleur par groupe de 4 steps (Plus sombre pour les groupes alternés)
        const isGroupAlt = Math.floor(colIndex / 4) % 2 === 1;
        const originalInactive = this.theme.stepInactive;
        if (isGroupAlt && !active) {
            this.theme.stepInactive = '#2A2A2A'; // Très sombre pour le contraste
        }
        
        this.drawStepButton(x, y, active, isPlaying);
        this.theme.stepInactive = originalInactive;
      });
    });

    // Footer info
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = '10px "Courier New", monospace';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`FL-90S CANVAS V1.0 - STEP: ${state.currentStep + 1}`, 20, logicalHeight - 15);

    this.ctx.restore();
  }
}
