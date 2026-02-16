import { UIElement } from '../UIElement';
import { Graphics } from '../Graphics';
import type { Theme } from '@types';

export class Panel extends UIElement {
  public inset: boolean;

  constructor(bounds?: Partial<import('@types').Bounds>, inset: boolean = false) {
    super(bounds);
    this.inset = inset;
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    Graphics.drawBevelRect(ctx, theme, pos.x, pos.y, this.width, this.height, this.inset);
    
    for (const child of this.children) {
      child.render(ctx, theme);
    }
  }
}
