import { UIElement } from '../UIElement';
import { GRID_CONFIG } from '@constants';
import type { Theme, Step } from '@types';

export class StepButton extends UIElement {
  public step: Step;
  public isPlaying: boolean | (() => boolean) = false;
  public onToggle?: () => void;
  public onPitchChange?: (delta: number) => void;

  constructor(step: Step, onToggle?: () => void, onPitchChange?: (delta: number) => void) {
    super({ width: GRID_CONFIG.buttonWidth, height: GRID_CONFIG.buttonHeight });
    this.step = step;
    this.onToggle = onToggle;
    this.onPitchChange = onPitchChange;
    this.interactive = true;
  }

  protected override onClick(): boolean {
    this.onToggle?.();
    return true;
  }

  protected override onWheel(_x: number, _y: number, deltaY: number): boolean {
    if (this.step.active) {
      this.onPitchChange?.(deltaY > 0 ? -1 : 1);
      return true;
    }
    return false;
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    const { width: w, height: h } = this;
    const active = this.step.active;
    const playing = typeof this.isPlaying === 'function' ? this.isPlaying() : this.isPlaying;

    ctx.fillStyle = active ? theme.stepActive : theme.stepInactive;
    ctx.fillRect(pos.x, pos.y, w, h);

    const light = active ? '#FF9966' : theme.stepBevelLight;
    const dark = active ? '#993300' : theme.stepBevelDark;

    ctx.lineWidth = 2;
    ctx.strokeStyle = light;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y + h); ctx.lineTo(pos.x, pos.y); ctx.lineTo(pos.x + w, pos.y);
    ctx.stroke();

    ctx.strokeStyle = dark;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y + h); ctx.lineTo(pos.x + w, pos.y + h); ctx.lineTo(pos.x + w, pos.y);
    ctx.stroke();
    
    const pitch = this.step.notes[0]?.pitch || 0;
    if (active && pitch !== 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.font = 'bold 9px Arial';
        ctx.textAlign = 'center';
        ctx.fillText((pitch > 0 ? '+' : '') + pitch, pos.x + w/2, pos.y + h/2 + 4);
    }

    if (playing) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillRect(pos.x, pos.y, w, h);
    }
  }
}
