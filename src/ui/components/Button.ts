import { UIElement } from '../UIElement';
import { Graphics } from '../Graphics';
import type { Theme } from '@types';

export class Button extends UIElement {
  public label: string;
  public onClickAction?: () => void;
  public action?: { type: string, data?: unknown };
  public isPressed: boolean = false;
  public fontSize: string = 'bold 11px Arial';

  constructor(label: string, width: number, height: number, onClick?: () => void, action?: { type: string, data?: unknown }) {
    super({ width, height });
    this.label = label;
    this.onClickAction = onClick;
    this.action = action;
    this.interactive = true;
  }

  protected override onClick(): boolean {
    if (this.action) {
      this.emit(this.action.type, this.action.data);
      return true;
    }
    if (this.onClickAction) {
      this.onClickAction();
      return true;
    }
    return false;
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    Graphics.drawBevelRect(ctx, theme, pos.x, pos.y, this.width, this.height, this.isPressed);
    
    ctx.fillStyle = theme.text;
    ctx.font = this.fontSize;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.label, pos.x + this.width / 2, pos.y + this.height / 2);
    ctx.textBaseline = 'alphabetic';
  }
}
