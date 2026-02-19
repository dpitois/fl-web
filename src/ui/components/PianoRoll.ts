import { UIElement } from '../UIElement';
import type { Track, Theme } from '@types';

export class PianoRoll extends UIElement {
  private track: Track;
  private onStepChange: () => void;
  private getGlobalCurrentStep: () => number;

  private rowHeight = 18;
  private colWidth = 45;
  private keyboardWidth = 60;
  private numRows = 24; // 2 octaves
  private numCols = 16;

  constructor(track: Track, onStepChange: () => void, getGlobalCurrentStep: () => number) {
    super({
      width: 16 * 45 + 60,
      height: 24 * 18 + 40
    });
    this.track = track;
    this.onStepChange = onStepChange;
    this.getGlobalCurrentStep = getGlobalCurrentStep;
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    
    // Draw Background
    ctx.fillStyle = theme.bg;
    ctx.fillRect(pos.x, pos.y, this.width, this.height);

    const gridX = pos.x + this.keyboardWidth;
    const gridY = pos.y + 10; // Adjusted for new layout

    // Draw Grid and Keyboard
    for (let row = 0; row < this.numRows; row++) {
      const y = gridY + (this.numRows - 1 - row) * this.rowHeight;
      const noteInOctave = row % 12;
      const isBlackKey = [1, 3, 6, 8, 10].includes(noteInOctave);

      // Keyboard
      ctx.fillStyle = isBlackKey ? '#000000' : '#FFFFFF';
      ctx.fillRect(pos.x, y, this.keyboardWidth, this.rowHeight - 1);
      ctx.strokeStyle = '#888888';
      ctx.lineWidth = 1;
      ctx.strokeRect(pos.x, y, this.keyboardWidth, this.rowHeight - 1);

      if (noteInOctave === 0) {
        ctx.fillStyle = '#888888';
        ctx.font = '9px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`C${Math.floor(row/12) + 1}`, pos.x + this.keyboardWidth - 5, y + 12);
      }

      // Grid Rows
      ctx.fillStyle = isBlackKey ? 'rgba(0, 0, 0, 0.3)' : 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(gridX, y, this.numCols * this.colWidth, this.rowHeight - 1);
      
      // Horizontal Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.beginPath();
      ctx.moveTo(gridX, y + this.rowHeight - 1);
      ctx.lineTo(gridX + this.numCols * this.colWidth, y + this.rowHeight - 1);
      ctx.stroke();
    }

    // Vertical Lines (Steps)
    for (let col = 0; col <= this.numCols; col++) {
      const x = gridX + col * this.colWidth;
      ctx.strokeStyle = col % 4 === 0 ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.moveTo(x, gridY);
      ctx.lineTo(x, gridY + this.numRows * this.rowHeight);
      ctx.stroke();
    }

    // Draw Notes
    this.track.steps.forEach((step, col) => {
      if (step.active) {
        const row = step.pitch; // 0 to 23
        if (row >= 0 && row < this.numRows) {
          const x = gridX + col * this.colWidth + 2;
          const y = gridY + (this.numRows - 1 - row) * this.rowHeight + 2;
          
          ctx.fillStyle = theme.stepActive;
          ctx.fillRect(x, y, this.colWidth - 4, this.rowHeight - 5);
          
          // Bevel effect on note
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
          ctx.strokeRect(x, y, this.colWidth - 4, this.rowHeight - 5);
        }
      }
    });

    // Draw Playhead
    const currentStep = this.getGlobalCurrentStep();
    const playheadX = gridX + currentStep * this.colWidth;
    ctx.fillStyle = theme.playhead;
    ctx.fillRect(playheadX, gridY, this.colWidth, this.numRows * this.rowHeight);
  }

  protected onMouseDown(absX: number, absY: number): boolean {
    const pos = this.absolutePosition;
    const gridX = pos.x + this.keyboardWidth;
    const gridY = pos.y + 10;

    if (absX >= gridX && absX < gridX + this.numCols * this.colWidth &&
        absY >= gridY && absY < gridY + this.numRows * this.rowHeight) {
      
      const col = Math.floor((absX - gridX) / this.colWidth);
      const row = this.numRows - 1 - Math.floor((absY - gridY) / this.rowHeight);
      
      const step = this.track.steps[col];
      
      if (step.active && step.pitch === row) {
        step.active = false;
      } else {
        step.active = true;
        step.pitch = row;
      }
      
      this.onStepChange();
      return true;
    }

    return false;
  }

  protected onClick(): boolean {
    return false;
  }
}
