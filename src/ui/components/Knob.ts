import { UIElement } from '../UIElement';
import { Graphics } from '../Graphics';
import type { Theme } from '@types';

export class Knob extends UIElement {
  public value: number;
  public min: number;
  public max: number;
  public label: string;
  public actionType?: string;
  public actionData?: any;

  private isDragging = false;
  private lastY = 0;

  constructor(label: string, size: number, value: number, min: number, max: number, actionType?: string, actionData?: any) {
    super({ width: size * 2, height: size * 2 + 10 });
    this.label = label;
    this.value = value;
    this.min = min;
    this.max = max;
    this.actionType = actionType;
    this.actionData = actionData;
    this.interactive = true;
  }

  protected override onMouseDown(_x: number, y: number): boolean {
    this.isDragging = true;
    this.lastY = y;
    return true;
  }

  protected override onMouseMove(_x: number, y: number): boolean {
    if (this.isDragging) {
      const delta = (this.lastY - y) * (this.max - this.min) / 100;
      this.value = Math.max(this.min, Math.min(this.max, this.value + delta));
      this.lastY = y;
      
      if (this.actionType) {
        this.emit(this.actionType, { ...this.actionData, value: this.value });
      }
      return true;
    }
    return false;
  }

  protected override onMouseUp(): boolean {
    this.isDragging = false;
    return true;
  }

  protected override onWheel(_x: number, _y: number, deltaY: number): boolean {
    const delta = (deltaY > 0 ? -1 : 1) * (this.max - this.min) / 20;
    this.value = Math.max(this.min, Math.min(this.max, this.value + delta));
    if (this.actionType) {
      this.emit(this.actionType, { ...this.actionData, value: this.value });
    }
    return true;
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    const size = this.width / 2;
    Graphics.drawKnob(ctx, theme, pos.x + size, pos.y + size, size, this.value, this.min, this.max, '');
    
    if (this.label) {
      ctx.fillStyle = theme.text;
      ctx.font = 'bold 8px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(this.label, pos.x + size, pos.y + size * 2 + 8);
    }
  }
}
