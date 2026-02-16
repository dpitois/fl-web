import { UIElement } from '../UIElement';
import { Graphics } from '../Graphics';
import type { Theme } from '@types';

export class Knob extends UIElement {
  public value: number;
  public min: number;
  public max: number;
  public label: string;
  public onValueChange?: (val: number) => void;

  constructor(label: string, radius: number, value: number, min: number, max: number, onValueChange?: (val: number) => void) {
    // Only add height for label if it exists
    const height = radius * 2 + (label ? 15 : 0);
    super({ width: radius * 2, height: height });
    this.label = label;
    this.value = value;
    this.min = min;
    this.max = max;
    this.onValueChange = onValueChange;
    this.interactive = true;
  }

  protected override onWheel(_absX: number, _absY: number, deltaY: number): boolean {
    const step = (this.max - this.min) / 20; // 5% step
    const newValue = Math.max(this.min, Math.min(this.max, this.value + (deltaY > 0 ? -step : step)));
    if (newValue !== this.value) {
      this.value = newValue;
      this.onValueChange?.(this.value);
      return true;
    }
    return true; // We consume the wheel event if it's on the knob, even if value doesn't change
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    const radius = this.width / 2;
    // We draw centered in our box
    Graphics.drawKnob(ctx, theme, pos.x + radius, pos.y + radius, radius, this.value, this.min, this.max, this.label);
  }
}
