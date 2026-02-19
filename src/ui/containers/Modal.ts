import { UIElement } from '../UIElement';
import { Panel } from './Panel';
import { Graphics } from '../Graphics';
import type { Theme } from '@types';

export class Modal extends UIElement {
  private panel: Panel;
  public title: string = 'WINDOW';
  public titleBarHeight = 22;

  constructor(width: number, height: number, x: number, y: number) {
    super();
    this.panel = new Panel({ width, height });
    this.panel.x = x;
    this.panel.y = y;
    this.addChild(this.panel);
  }

  public get contentPanel(): Panel {
    return this.panel;
  }

  public arrange(): void {
    if (this.parent) {
      this.width = this.parent.width;
      this.height = this.parent.height;
    }
    super.arrange();
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    // Background overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(this.absolutePosition.x, this.absolutePosition.y, this.width, this.height);

    const pPos = this.panel.absolutePosition;
    
    // Panel Bevel
    Graphics.drawBevelRect(ctx, theme, pPos.x, pPos.y, this.panel.width, this.panel.height, false);

    // Title Bar (Draw BEFORE children so they appear on top if needed)
    ctx.fillStyle = '#000080';
    ctx.fillRect(pPos.x + 3, pPos.y + 3, this.panel.width - 6, this.titleBarHeight);
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.title, pPos.x + 8, pPos.y + 3 + this.titleBarHeight / 2);
    ctx.textBaseline = 'alphabetic';

    // Render children
    for (const child of this.panel.children) {
      child.render(ctx, theme);
    }
  }

  public isTitleBarHit(absX: number, absY: number): boolean {
    const pPos = this.panel.absolutePosition;
    return (absX >= pPos.x && absX <= pPos.x + this.panel.width &&
            absY >= pPos.y && absY <= pPos.y + this.titleBarHeight + 5);
  }

  protected onClick(absX: number, absY: number): boolean {
    return this.panel.isHit(absX, absY);
  }
}
