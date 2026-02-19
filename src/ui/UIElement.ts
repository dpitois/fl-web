import type { Bounds, Point } from '@types';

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
    return this;
  }

  /**
   * Get absolute position in the coordinate system
   */
  public get absolutePosition(): Point {
    if (!this.parent) {
      return { x: this.x, y: this.y };
    }
    const parentPos = this.parent.absolutePosition;
    return {
      x: parentPos.x + this.x,
      y: parentPos.y + this.y
    };
  }

  /**
   * Check if a point (absolute coordinates) hits this element
   */
  public isHit(absX: number, absoluteY: number): boolean {
    const pos = this.absolutePosition;
    return (
      absX >= pos.x &&
      absX <= pos.x + this.width &&
      absoluteY >= pos.y &&
      absoluteY <= pos.y + this.height
    );
  }

  /**
   * Dispatches a click event to the component tree.
   * Returns true if the event was handled.
   */
  public dispatchClick(absX: number, absY: number): boolean {
    // Traverse children first (top-most elements first)
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchClick(absX, absY)) {
        return true;
      }
    }

    if (this.isHit(absX, absY)) {
      return this.onClick(absX, absY);
    }

    return false;
  }

  /**
   * Dispatches a wheel event to the component tree.
   */
  public dispatchWheel(absX: number, absY: number, deltaY: number): boolean {
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchWheel(absX, absY, deltaY)) {
        return true;
      }
    }

    if (this.isHit(absX, absY)) {
      return this.onWheel(absX, absY, deltaY);
    }

    return false;
  }

  /**
   * Dispatches a mouse down event.
   */
  public dispatchMouseDown(absX: number, absY: number): boolean {
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchMouseDown(absX, absY)) {
        return true;
      }
    }
    if (this.isHit(absX, absY)) {
      return this.onMouseDown(absX, absY);
    }
    return false;
  }

  /**
   * Dispatches a mouse move event.
   */
  public dispatchMouseMove(absX: number, absY: number): boolean {
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchMouseMove(absX, absY)) {
        return true;
      }
    }
    return this.onMouseMove(absX, absY);
  }

  /**
   * Dispatches a mouse up event.
   */
  public dispatchMouseUp(absX: number, absY: number): boolean {
    for (let i = this.children.length - 1; i >= 0; i--) {
      if (this.children[i].dispatchMouseUp(absX, absY)) {
        return true;
      }
    }
    return this.onMouseUp(absX, absY);
  }

  /**
   * Emits an action that bubbles up to the root element.
   */
  public emit(action: string, data?: unknown): void {
    if (this.parent) {
      this.parent.onChildAction(action, data);
    }
  }

  /**
   * Internal handler for bubbling actions.
   */
  public onChildAction(action: string, data?: unknown): void {
    if (this.parent) {
      this.parent.onChildAction(action, data);
    }
  }

  /**
   * Default handlers (to be overridden)
   */
  protected onClick(_absX: number, _absY: number): boolean {
    return false;
  }

  protected onMouseDown(_absX: number, _absY: number): boolean {
    return false;
  }

  protected onMouseMove(_absX: number, _absY: number): boolean {
    return false;
  }

  protected onMouseUp(_absX: number, _absY: number): boolean {
    return false;
  }

  protected onWheel(_absX: number, _absY: number, _deltaY: number): boolean {
    return false;
  }

  /**
   * Finds the deepest element at the absolute coordinates
   */
  public findElementAt(absX: number, absY: number): UIElement | null {
    // Check children first (top-most elements)
    for (let i = this.children.length - 1; i >= 0; i--) {
      const found = this.children[i].findElementAt(absX, absY);
      if (found) return found;
    }

    // Check self
    if (this.isHit(absX, absY)) {
      return this;
    }

    return null;
  }

  /**
   * Main render call
   */
  public abstract render(ctx: CanvasRenderingContext2D, theme: any): void;

  /**
   * Handle layout calculations (to be implemented by containers)
   */
  public arrange(): void {
    for (const child of this.children) {
      child.arrange();
    }
  }
}
