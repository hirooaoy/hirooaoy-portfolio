function toLinear(channel: number) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export function createSurfaceReader() {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return undefined;

  const colors = new Map<string, Uint8ClampedArray>();
  const readColor = (color: string) => {
    const cached = colors.get(color);
    if (cached) return cached;

    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "transparent";
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const pixel = context.getImageData(0, 0, 1, 1).data;
    if (colors.size >= 128) colors.clear();
    colors.set(color, pixel);
    return pixel;
  };

  return function isDarkSurface(x: number, y: number) {
    let red = 0;
    let green = 0;
    let blue = 0;
    let coverage = 0;

    for (const layer of document.elementsFromPoint(x, y)) {
      const [r, g, b, alpha] = readColor(getComputedStyle(layer).backgroundColor);
      const weight = (alpha / 255) * (1 - coverage);
      red += r * weight;
      green += g * weight;
      blue += b * weight;
      coverage += weight;
      if (coverage >= 0.995) break;
    }

    // Transparent layers reveal the surfaces behind them, or the browser canvas.
    const canvasContribution = 255 * (1 - coverage);
    const luminance = 0.2126 * toLinear(red + canvasContribution)
      + 0.7152 * toLinear(green + canvasContribution)
      + 0.0722 * toLinear(blue + canvasContribution);
    return luminance < 0.32;
  };
}
