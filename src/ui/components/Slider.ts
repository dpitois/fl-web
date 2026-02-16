import { UIElement } from '../UIElement';
import { Graphics } from '../Graphics';
import type { Theme } from '@types';

export class Slider extends UIElement {
  public value: number;
  public label: string;
  public onValueChange?: (val: number) => void;

  constructor(label: string, width: number, height: number, value: number, onValueChange?: (val: number) => void) {
    super({ width, height: height + 15 }); // Space for label
    this.label = label;
    this.value = value;
    this.onValueChange = onValueChange;
    this.interactive = true;
  }

  protected override onClick(absX: number): boolean {
    const pos = this.absolutePosition;
    const percent = (absX - pos.x) / this.width;
    this.value = Math.max(0, Math.min(1, percent));
    this.onValueChange?.(this.value);
    return true;
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    Graphics.drawSlider(ctx, theme, pos.x, pos.y, this.width, this.height - 15, this.value, this.label);
  }
}
