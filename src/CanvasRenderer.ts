import type { Theme, SequencerState } from '@types';
import { GRID_CONFIG, UI_SCALE } from '@constants';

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

  public setTheme(theme: any) {
    this.theme = theme;
  }

  public resize() {
    const logicalWidth = GRID_CONFIG.labelWidth + (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter) * GRID_CONFIG.steps + 20;
    const logicalHeight = (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter) * GRID_CONFIG.rows + 130;
    
    this.canvas.width = logicalWidth * UI_SCALE;
    this.canvas.height = logicalHeight * UI_SCALE;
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

  public render(state: SequencerState) {
    this.clear();

    this.ctx.save();
    this.ctx.scale(UI_SCALE, UI_SCALE);

    const logicalWidth = this.canvas.width / UI_SCALE;
    const logicalHeight = this.canvas.height / UI_SCALE;

    // Draw Main Panel
    this.drawBevelRect(5, 5, logicalWidth - 10, logicalHeight - 10);

    // Toolbar Area (top)
    this.drawBevelRect(15, 15, 100, 40, state.isPlaying); // Play Button
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 14px "Courier New", monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(state.isPlaying ? 'STOP' : 'PLAY', 65, 40);

    // BPM Display
    this.drawBevelRect(125, 15, 80, 40, true); // Inset display
    this.ctx.fillStyle = '#FF0000';
    this.ctx.font = 'bold 20px "Courier New", monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(`${state.bpm}`, 165, 42);

    // BPM Knob
    this.drawKnob(235, 30, 15, state.bpm, 40, 250, 'TEMPO');

    // Skin Selector
    const skinX = 270;
    const skinWidth = 80;
    this.drawBevelRect(skinX, 15, skinWidth, 40);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 9px "Courier New", monospace';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('SKIN', skinX + skinWidth / 2, 26);
    this.ctx.font = 'bold 11px Arial';
    this.ctx.fillText(this.theme.name, skinX + skinWidth / 2, 42);

    // Genre Selector
    const genreX = 360;
    const genreWidth = 80;
    this.drawBevelRect(genreX, 15, genreWidth, 40);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 9px "Courier New", monospace';
    this.ctx.fillText('GENRE', genreX + genreWidth / 2, 26);
    this.ctx.font = 'bold 11px Arial';
    // Le nom du genre sera passé via l'état ou géré autrement, 
    // pour l'instant on va l'afficher statiquement ou via un paramètre additionnel.
    // Ajoutons une propriété optionnelle au SequencerState pour le nom du preset.
    this.ctx.fillText((state as any).genreName || 'NONE', genreX + genreWidth / 2, 42);

    // Save/Export/Import Buttons
    const fileX = 450;
    const btnW = 50;
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = 'bold 11px Arial';
    this.ctx.textAlign = 'center';
    
    // Save (Local)
    this.drawBevelRect(fileX, 15, btnW, 40);
    this.ctx.fillStyle = this.theme.text; // Reset après drawBevelRect
    this.ctx.fillText('SAVE', fileX + btnW / 2, 40);
    
    // Export (File)
    this.drawBevelRect(fileX + 60, 15, btnW, 40);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.fillText('EXP', fileX + 60 + btnW / 2, 40);
    
    // Import (File)
    this.drawBevelRect(fileX + 120, 15, btnW, 40);
    this.ctx.fillStyle = this.theme.text;
    this.ctx.fillText('IMP', fileX + 120 + btnW / 2, 40);

    // Draw Tracks
    const gridOffsetY = GRID_CONFIG.gridOffsetY;

    // Draw Playhead Indicators (The "mini track" of LEDs)
    const playheadY = gridOffsetY - 25;
    state.pattern.tracks[0].steps.forEach((_, colIndex) => {
      const x = GRID_CONFIG.labelWidth + colIndex * (GRID_CONFIG.buttonWidth + GRID_CONFIG.gutter) + (GRID_CONFIG.buttonWidth / 2) - 4;
      const isActive = state.currentStep === colIndex;
      
      // LED Housing
      this.ctx.fillStyle = this.theme.panelBevelDark;
      this.ctx.fillRect(x - 1, playheadY - 1, 10, 10);
      
      // LED Light
      this.ctx.fillStyle = isActive ? '#FF0000' : '#440000'; // Rouge vif si actif, rouge sombre sinon
      this.ctx.fillRect(x, playheadY, 8, 8);
      
      if (isActive) {
          // Glow effect
          this.ctx.shadowBlur = 5;
          this.ctx.shadowColor = '#FF0000';
          this.ctx.fillRect(x + 2, playheadY + 2, 4, 4);
          this.ctx.shadowBlur = 0;
      }
    });

    state.pattern.tracks.forEach((track, rowIndex) => {
      const y = gridOffsetY + rowIndex * (GRID_CONFIG.buttonHeight + GRID_CONFIG.gutter);
      
      // Mute Button (LED look)
      const muteX = 20;
      const muteY = y + 10;
      const muteSize = 12;
      this.drawBevelRect(muteX, muteY, muteSize, muteSize, track.muted);
      this.ctx.fillStyle = track.muted ? '#660000' : '#00FF00'; // Rouge si mute, vert si actif
      this.ctx.fillRect(muteX + 2, muteY + 2, muteSize - 4, muteSize - 4);

      // Volume Knob
      this.drawKnob(60, y + 15, 12, track.volume, 0, 1, '');

      // Track Label
      this.ctx.fillStyle = this.theme.text;
      this.ctx.font = 'bold 11px "Courier New", monospace';
      this.ctx.textAlign = 'right';
      const labelColor = track.muted ? '#666666' : this.theme.text;
      this.ctx.fillStyle = labelColor;
      this.ctx.fillText(track.name.toUpperCase(), GRID_CONFIG.labelWidth - 10, y + 20);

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
