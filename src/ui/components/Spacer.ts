import { UIElement } from '../UIElement';
import type { Theme } from '@types';

export class Spacer extends UIElement {
  constructor(width: number, height: number) {
    super({ width, height });
  }

  public render(_ctx: CanvasRenderingContext2D, _theme: Theme): void {
    // Spacers are invisible
  }
}
