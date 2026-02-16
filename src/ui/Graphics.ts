import type { Theme } from '@types';

export class Graphics {
  /**
   * Draws a beveled rectangle (Win95 style)
   */
  public static drawBevelRect(
    ctx: CanvasRenderingContext2D,
    theme: Theme,
    x: number,
    y: number,
    w: number,
    h: number,
    inset: boolean = false
  ) {
    const light = inset ? theme.panelBevelDark : theme.panelBevelLight;
    const dark = inset ? theme.panelBevelLight : theme.panelBevelDark;

    ctx.fillStyle = theme.panelBg;
    ctx.fillRect(x, y, w, h);

    ctx.lineWidth = 2;
    
    // Top & Left
    ctx.strokeStyle = light;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();

    // Bottom & Right
    ctx.strokeStyle = dark;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y);
    ctx.stroke();
  }

  /**
   * Draws a circular knob
   */
  public static drawKnob(
    ctx: CanvasRenderingContext2D,
    theme: Theme,
    x: number,
    y: number,
    radius: number,
    value: number,
    min: number,
    max: number,
    label: string
  ) {
    const startAngle = 0.75 * Math.PI;
    const endAngle = 2.25 * Math.PI;
    const percent = (value - min) / (max - min);
    const currentAngle = startAngle + (endAngle - startAngle) * percent;

    // Outer circle (bevel)
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = theme.panelBevelDark;
    ctx.fill();
    ctx.strokeStyle = theme.panelBevelLight;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner circle (knob face)
    ctx.beginPath();
    ctx.arc(x, y, radius - 2, 0, 2 * Math.PI);
    ctx.fillStyle = theme.panelBg;
    ctx.fill();

    // Indicator line
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(
      x + Math.cos(currentAngle) * (radius - 5),
      y + Math.sin(currentAngle) * (radius - 5)
    );
    ctx.strokeStyle = theme.stepActive;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();

    if (label) {
      ctx.fillStyle = theme.text;
      ctx.font = 'bold 9px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(label, x, y + radius + 12);
    }
  }

  /**
   * Draws a horizontal slider
   */
  public static drawSlider(
    ctx: CanvasRenderingContext2D,
    theme: Theme,
    x: number,
    y: number,
    w: number,
    h: number,
    value: number,
    label: string
  ) {
    // Track (inset)
    this.drawBevelRect(ctx, theme, x, y + h / 2 - 4, w, 8, true);
    
    // Handle (bevel)
    const handleW = 12;
    const handlePos = x + (w - handleW) * value;
    this.drawBevelRect(ctx, theme, handlePos, y, handleW, h);
    
    // Label
    ctx.fillStyle = theme.text;
    ctx.font = 'bold 9px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h + 12);
  }
}
