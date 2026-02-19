import type { Theme, SequencerState } from '@types';
import { UIElement } from '@ui';

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private theme: Theme;
  public currentScale: number = 1;
  public rootElement: UIElement | null = null;

  constructor(canvas: HTMLCanvasElement, theme: Theme) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2D context');
    this.ctx = context;
    this.theme = theme;
    this.resize();
  }

  public setTheme(theme: Theme) {
    this.theme = theme;
  }

  public resize() {
    const logicalWidth = 1020; 
    const logicalHeight = 700;
    
    const scaleX = window.innerWidth / logicalWidth;
    const scaleY = window.innerHeight / logicalHeight;
    let scale = Math.min(scaleX, scaleY);

    const maxWidth = 1250;
    if (logicalWidth * scale > maxWidth) scale = maxWidth / logicalWidth;

    this.currentScale = scale;
    this.canvas.width = logicalWidth * this.currentScale;
    this.canvas.height = logicalHeight * this.currentScale;

    if (this.rootElement) {
        this.rootElement.width = logicalWidth;
        this.rootElement.height = logicalHeight;
        this.rootElement.arrange();
    }
  }

  public clear() {
    this.ctx.fillStyle = this.theme.bg;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  public render(state: SequencerState) {
    this.clear();
    
    if (!this.rootElement) return;

    this.ctx.save();
    this.ctx.scale(this.currentScale, this.currentScale);

    // Optimized: only arrange if something marked as dirty
    this.rootElement.arrange();
    
    this.rootElement.render(this.ctx, this.theme);

    const logicalHeight = this.canvas.height / this.currentScale;
    this.ctx.fillStyle = this.theme.text;
    this.ctx.font = '10px "Courier New", monospace';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(`FL-90S CANVAS V1.2 - PAGE: ${state.currentPatternIndex + 1} - STEP: ${state.currentStep + 1}`, 20, logicalHeight - 15);

    this.ctx.restore();
  }
}
