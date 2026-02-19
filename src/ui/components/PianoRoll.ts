import { UIElement } from '../UIElement';
import type { Theme, Track, SequencerState } from '@types';

export class PianoRoll extends UIElement {
  private numCols = 16;
  private numRows = 24;
  private colWidth = 40;
  private rowHeight = 18;
  private keyboardWidth = 60;
  
  private track: Track;
  private state: SequencerState;
  private onStepChange: () => void;
  private getCurrentStep: () => number;

  constructor(
    track: Track,
    state: SequencerState,
    onStepChange: () => void,
    getCurrentStep: () => number
  ) {
    super();
    this.track = track;
    this.state = state;
    this.onStepChange = onStepChange;
    this.getCurrentStep = getCurrentStep;
    this.width = this.keyboardWidth + this.numCols * this.colWidth;
    this.height = this.numRows * this.rowHeight + 20;
    this.interactive = true;
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    
    // Draw Background
    ctx.fillStyle = theme.bg;
    ctx.fillRect(pos.x, pos.y, this.width, this.height);

    const gridX = pos.x + this.keyboardWidth;
    const gridY = pos.y + 10;

    // Draw Grid
    for (let r = 0; r < this.numRows; r++) {
      const y = gridY + r * this.rowHeight;
      const isBlackKey = [1, 3, 6, 8, 10].includes((this.numRows - 1 - r) % 12);
      ctx.fillStyle = isBlackKey ? '#1a1a1a' : '#2a2a2a';
      ctx.fillRect(gridX, y, this.numCols * this.colWidth, this.rowHeight);
      
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(gridX, y);
      ctx.lineTo(gridX + this.numCols * this.colWidth, y);
      ctx.stroke();
    }

    for (let c = 0; c <= this.numCols; c++) {
      ctx.strokeStyle = c % 4 === 0 ? '#666' : '#444';
      ctx.beginPath();
      ctx.moveTo(gridX + c * this.colWidth, gridY);
      ctx.lineTo(gridX + c * this.colWidth, gridY + this.numRows * this.rowHeight);
      ctx.stroke();
    }

    // Draw Playhead
    const currentStep = this.getCurrentStep();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(gridX + currentStep * this.colWidth, gridY, this.colWidth, this.numRows * this.rowHeight);

    // Draw Keyboard
    for (let r = 0; r < this.numRows; r++) {
      const y = gridY + r * this.rowHeight;
      const pitch = this.numRows - 1 - r;
      const isBlackKey = [1, 3, 6, 8, 10].includes(pitch % 12);
      
      ctx.fillStyle = isBlackKey ? '#000' : '#fff';
      ctx.fillRect(pos.x, y, this.keyboardWidth, this.rowHeight);
      
      if (!isBlackKey) {
        ctx.fillStyle = '#999';
        ctx.font = '8px Arial';
        if (pitch % 12 === 0) ctx.fillText(`C${Math.floor(pitch/12) + 1}`, pos.x + 40, y + 12);
      }
      
      ctx.strokeStyle = '#666';
      ctx.strokeRect(pos.x, y, this.keyboardWidth, this.rowHeight);
    }

    // Draw Notes
    this.track.steps.forEach((step, colIndex) => {
      step.notes.forEach(note => {
        const x = gridX + colIndex * this.colWidth;
        const y = gridY + (this.numRows - 1 - note.pitch) * this.rowHeight;
        const w = note.length * this.colWidth;
        
        ctx.fillStyle = '#b38f00';
        ctx.fillRect(x + 2, y + 2, w - 4, this.rowHeight - 4);
        
        ctx.fillStyle = '#ffcc00';
        ctx.fillRect(x + 1, y + 1, w - 3, this.rowHeight - 5);
      });
    });

    // Draw Current Note (being drawn)
    if (this.state.drawingNote) {
      const x = gridX + this.state.drawingNote.col * this.colWidth;
      const y = gridY + (this.numRows - 1 - this.state.drawingNote.row) * this.rowHeight;
      const w = this.state.drawingNote.length * this.colWidth;
      ctx.fillStyle = 'rgba(255, 204, 0, 0.5)';
      ctx.fillRect(x, y, w, this.rowHeight);
    }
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
      const existingNoteIndex = step.notes.findIndex(n => n.pitch === row);

      if (existingNoteIndex !== -1) {
        step.notes.splice(existingNoteIndex, 1);
        if (step.notes.length === 0) step.active = false;
        this.onStepChange();
      } else {
        // Start drawing - state is global now
        this.state.drawingNote = { col, row, length: 1 };
      }
      return true;
    }
    return false;
  }

  protected onMouseMove(absX: number): boolean {
    if (!this.state.drawingNote) return false;

    const pos = this.absolutePosition;
    const gridX = pos.x + this.keyboardWidth;
    const col = Math.floor((absX - gridX) / this.colWidth);

    if (col >= this.state.drawingNote.col) {
      const newLength = Math.min(this.numCols - this.state.drawingNote.col, col - this.state.drawingNote.col + 1);
      if (this.state.drawingNote.length !== newLength) {
        this.state.drawingNote.length = newLength;
        return true; // Main loop will call rebuildUI
      }
    }
    return false;
  }

  protected onMouseUp(): boolean {
    if (this.state.drawingNote) {
      const step = this.track.steps[this.state.drawingNote.col];
      step.active = true;
      step.notes.push({ pitch: this.state.drawingNote.row, length: this.state.drawingNote.length });
      
      this.state.drawingNote = undefined;
      this.onStepChange();
      return true;
    }
    return false;
  }

  protected onClick(): boolean {
    return false;
  }
}
