import { UIElement } from '../UIElement';
import type { Theme } from '@types';

export class LED extends UIElement {
  public isOn: boolean | (() => boolean);
  public onColor: string;
  public offColor: string;
  public action?: { type: string, data?: unknown };

  constructor(
    isOn: boolean | (() => boolean) = false, 
    action?: { type: string, data?: unknown },
    size: number = 8, 
    onColor: string = '#FF0000', 
    offColor: string = '#440000'
  ) {
    super({ width: size + 2, height: size + 2 });
    this.isOn = isOn;
    this.onColor = onColor;
    this.offColor = offColor;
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
    const size = this.width - 2;
    const active = typeof this.isOn === 'function' ? this.isOn() : this.isOn;

    // Housing
    ctx.fillStyle = theme.panelBevelDark;
    ctx.fillRect(pos.x, pos.y, size + 2, size + 2);

    // Light
    ctx.fillStyle = active ? this.onColor : this.offColor;
    ctx.fillRect(pos.x + 1, pos.y + 1, size, size);

    if (active) {
      ctx.save();
      ctx.shadowBlur = 5;
      ctx.shadowColor = this.onColor;
      ctx.fillRect(pos.x + 2, pos.y + 2, size - 2, size - 2);
      ctx.restore();
    }
  }
}
