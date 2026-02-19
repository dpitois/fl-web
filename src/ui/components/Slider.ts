import { UIElement } from '../UIElement';
import { Graphics } from '../Graphics';
import type { Theme } from '@types';

export class Slider extends UIElement {
  public value: number;
  public min: number;
  public max: number;
  public label: string;
  public actionType?: string;
  public actionData?: any;

  private isDragging = false;

  constructor(label: string, width: number, height: number, value: number, actionType?: string, actionData?: any, min: number = 0, max: number = 1) {
    super({ width, height: height + 15 });
    this.label = label;
    this.value = value;
    this.min = min;
    this.max = max;
    this.actionType = actionType;
    this.actionData = actionData;
    this.interactive = true;
  }

  private handleMove(absX: number) {
    const pos = this.absolutePosition;
    const padding = 10;
    const trackWidth = this.width - padding * 2;
    const normX = Math.max(0, Math.min(1, (absX - (pos.x + padding)) / trackWidth));
    this.value = this.min + normX * (this.max - this.min);
    
    if (this.actionType) {
      this.emit(this.actionType, { ...this.actionData, value: this.value });
    }
  }

  protected override onMouseDown(absX: number): boolean {
    this.isDragging = true;
    this.handleMove(absX);
    return true;
  }

  protected override onMouseMove(absX: number): boolean {
    if (this.isDragging) {
      this.handleMove(absX);
      return true;
    }
    return false;
  }

  protected override onMouseUp(): boolean {
    this.isDragging = false;
    return true;
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    // Current Slider height is this.height - 15 (label space)
    Graphics.drawSlider(ctx, theme, pos.x, pos.y + 10, this.width, this.height - 15, this.value, '');
    
    if (this.label) {
      ctx.fillStyle = theme.text;
      ctx.font = 'bold 9px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(this.label, pos.x + this.width / 2, pos.y + 8);
    }
  }
}
