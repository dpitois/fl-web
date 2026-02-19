import type { Bounds, Point, Theme } from '@types';

export abstract class UIElement {
  public x: number = 0;
  public y: number = 0;
  public width: number = 0;
  public height: number = 0;
  public padding: number = 0;
  public margin: number = 0;
  public interactive: boolean = false;
  
  public parent: UIElement | null = null;
  public children: UIElement[] = [];

  private _cachedAbsPos: Point | null = null;
  protected _isDirty: boolean = true;

  constructor(bounds?: Partial<Bounds>) {
    if (bounds) {
      this.x = bounds.x ?? 0;
      this.y = bounds.y ?? 0;
      this.width = bounds.width ?? 0;
      this.height = bounds.height ?? 0;
    }
  }

  public addChild(child: UIElement) {
    child.parent = this;
    this.children.push(child);
    this.markDirty();
    return this;
  }

  public markDirty() {
    this._isDirty = true;
    this._cachedAbsPos = null;
    // Invalidate children cache too, as their absolute position depends on ours
    this.children.forEach(child => child.markDirty());
  }

  /**
   * Get absolute position in the coordinate system (cached)
   */
  public get absolutePosition(): Point {
    if (this._cachedAbsPos) return this._cachedAbsPos;

    if (!this.parent) {
      this._cachedAbsPos = { x: this.x, y: this.y };
    } else {
      const parentPos = this.parent.absolutePosition;
      this._cachedAbsPos = {
        x: parentPos.x + this.x,
        y: parentPos.y + this.y
      };
    }
    return this._cachedAbsPos;
  }

  /**
   * Arrange logic (to be overridden by containers)
   */
  public arrange(): void {
    if (!this._isDirty) return;
    
    this.children.forEach(child => child.arrange());
    this._isDirty = false;
  }

  public abstract render(ctx: CanvasRenderingContext2D, theme: Theme): void;

  public findElementAt(absX: number, absY: number): UIElement | null {
    for (let i = this.children.length - 1; i >= 0; i--) {
      const found = this.children[i].findElementAt(absX, absY);
      if (found) return found;
    }
    return this.isHit(absX, absY) ? this : null;
  }

  public isHit(absX: number, absoluteY: number): boolean {
    const pos = this.absolutePosition;
    return (
      absX >= pos.x &&
      absX <= pos.x + this.width &&
      absoluteY >= pos.y &&
      absoluteY <= pos.y + this.height
    );
  }

  public dispatchClick(absX: number, absY: number): boolean {
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchClick(absX, absY)) return true;
    }
    if (this.isHit(absX, absY)) return this.onClick(absX, absY);
    return false;
  }

  public dispatchWheel(absX: number, absY: number, deltaY: number): boolean {
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchWheel(absX, absY, deltaY)) return true;
    }
    if (this.isHit(absX, absY)) return this.onWheel(absX, absY, deltaY);
    return false;
  }

  public dispatchMouseDown(absX: number, absY: number): boolean {
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchMouseDown(absX, absY)) return true;
    }
    if (this.isHit(absX, absY)) return this.onMouseDown(absX, absY);
    return false;
  }

  public dispatchMouseMove(absX: number, absY: number): boolean {
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchMouseMove(absX, absY)) return true;
    }
    return this.onMouseMove(absX, absY);
  }

  public dispatchMouseUp(absX: number, absY: number): boolean {
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchMouseUp(absX, absY)) return true;
    }
    return this.onMouseUp(absX, absY);
  }

  public emit(action: string, data?: unknown): void {
    if (this.parent) this.parent.onChildAction(action, data);
  }

  public onChildAction(action: string, data?: unknown): void {
    if (this.parent) this.parent.onChildAction(action, data);
  }

  protected onClick(_absX: number, _absY: number): boolean { return false; }
  protected onMouseDown(_absX: number, _absY: number): boolean { return false; }
  protected onMouseMove(_absX: number, _absY: number): boolean { return false; }
  protected onMouseUp(_absX: number, _absY: number): boolean { return false; }
  protected onWheel(_absX: number, _absY: number, _deltaY: number): boolean { return false; }
}
