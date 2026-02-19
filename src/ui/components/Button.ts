import { UIElement } from '../UIElement';
import { Graphics } from '../Graphics';
import type { Theme, UIAction } from '@types';

export class Button extends UIElement {
  public label: string | (() => string);
  public action?: UIAction;
  public isPressed: boolean | (() => boolean) = false;
  public fontSize: string = 'bold 11px Arial';

  constructor(label: string | (() => string), width: number, height: number, action?: UIAction) {
    super({ width, height });
    this.label = label;
    this.action = action;
    this.interactive = true;
  }

  protected override onClick(): boolean {
    if (this.action) {
      this.emit(this.action.type, this.action.data);
      return true;
    }
    return false;
  }

  public render(ctx: CanvasRenderingContext2D, theme: Theme): void {
    const pos = this.absolutePosition;
    const pressed = typeof this.isPressed === 'function' ? this.isPressed() : this.isPressed;
    Graphics.drawBevelRect(ctx, theme, pos.x, pos.y, this.width, this.height, pressed);
    
    const text = typeof this.label === 'function' ? this.label() : this.label;
    ctx.fillStyle = theme.text;
    ctx.font = this.fontSize;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pos.x + this.width / 2, pos.y + this.height / 2);
    ctx.textBaseline = 'alphabetic';
  }
}
