import { UIElement } from '../UIElement';
import type { LayoutOrientation, Theme } from '@types';

export type Alignment = 'start' | 'center';

export class StackPanel extends UIElement {
  public orientation: LayoutOrientation = 'vertical';
  public gap: number = 0;
  public alignItems: Alignment = 'start';

  constructor(orientation: LayoutOrientation = 'vertical', gap: number = 0) {
    super();
    this.orientation = orientation;
    this.gap = gap;
  }

  public override arrange(): void {
    // 1. First pass: calculate total size
    let totalW = 0;
    let totalH = 0;

    for (const child of this.children) {
      child.arrange();
      if (this.orientation === 'horizontal') {
        totalW += child.width + (totalW > 0 ? this.gap : 0);
        totalH = Math.max(totalH, child.height);
      } else {
        totalH += child.height + (totalH > 0 ? this.gap : 0);
        totalW = Math.max(totalW, child.width);
      }
    }

    if (this.width === 0) this.width = totalW;
    if (this.height === 0) this.height = totalH;

    // 2. Second pass: position children
    let currentX = 0;
    let currentY = 0;

    for (const child of this.children) {
      if (this.orientation === 'horizontal') {
        child.x = currentX;
        // Vertical Alignment
        if (this.alignItems === 'center') {
          child.y = (this.height - child.height) / 2;
        } else {
          child.y = 0;
        }
        currentX += child.width + this.gap;
      } else {
        child.y = currentY;
        // Horizontal Alignment
        if (this.alignItems === 'center') {
          child.x = (this.width - child.width) / 2;
        } else {
          child.x = 0;
        }
        currentY += child.height + this.gap;
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    for (const child of this.children) {
      child.render(ctx, theme);
    }
  }
}
