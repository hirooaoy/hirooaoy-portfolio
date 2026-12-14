import { fallenSlab, woodlandDoor, type DoorDesign } from "./portfolio-door-designs";
import { pencilGuides, planSlabStrokes, sketchStyles, type SketchStyle, type TimedStroke } from "./portfolio-slab-strokes";
import { prepareWoodlandSketch, woodlandDuration } from "./portfolio-woodland";

const drawingSize = 600;
const paper = "#f8f3e3";

function surface(width: number, height: number, resolution = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * resolution);
  canvas.height = Math.ceil(height * resolution);
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.scale(resolution, resolution);
  return { canvas, context };
}

export function isolateDoorInk(image: HTMLImageElement) {
  const source = surface(drawingSize, drawingSize, image.naturalWidth / drawingSize);
  if (!source) return null;
  source.context.drawImage(image, 0, 0, drawingSize, drawingSize);
  const pixels = source.context.getImageData(0, 0, source.canvas.width, source.canvas.height);

  for (let i = 0; i < pixels.data.length; i += 4) {
    const lightness = pixels.data[i] * 0.25 + pixels.data[i + 1] * 0.65 + pixels.data[i + 2] * 0.1;
    // Lift the reference paper out of the image while keeping the low-contrast ink wash.
    const pigment = Math.min(1, Math.max(0, (232 - lightness) / 202));
    pixels.data[i] = 29;
    pixels.data[i + 1] = 25;
    pixels.data[i + 2] = 19;
    pixels.data[i + 3] = Math.round(pigment * 255);
  }

  source.context.putImageData(pixels, 0, 0);
  return source.canvas;
}

function sketchStroke(context: CanvasRenderingContext2D, stroke: TimedStroke, time: number) {
  if (time <= stroke.start) return;
  context.lineWidth = stroke.width;
  if (time >= stroke.end) {
    context.stroke(stroke.shape);
    return;
  }

  const progress = (stroke.points.length - 1) * (time - stroke.start) / (stroke.end - stroke.start);
  const last = Math.floor(progress);
  const point = stroke.points[last];
  const next = stroke.points[last + 1];
  context.beginPath();
  context.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i <= last; i += 1) context.lineTo(stroke.points[i].x, stroke.points[i].y);
  context.lineTo(point.x + (next.x - point.x) * (progress - last), point.y + (next.y - point.y) * (progress - last));
  context.stroke();
}

function warpedPath(path: SVGPathElement, mapX: (x: number) => number, scaleY: number) {
  const length = path.getTotalLength();
  const samples = Math.max(1, Math.ceil(length / 4));
  const pairs = Array.from({ length: samples }, (_, i) => {
    const point = path.getPointAtLength((length * i) / samples);
    return `${mapX(point.x).toFixed(2)} ${(point.y * scaleY).toFixed(2)}`;
  });
  return `M${pairs.join("L")}Z`;
}

export function prepareDoorArtwork({ ink, variant, style, title, width, height, outline, opening }: {
  ink: HTMLCanvasElement | null | undefined;
  variant: DoorDesign;
  style: SketchStyle;
  title: DOMRect;
  width: number;
  height: number;
  outline: SVGPathElement;
  opening: SVGPathElement;
}) {
  const woodland = variant === "woodland";
  const design = woodland ? woodlandDoor : fallenSlab;
  if (!woodland && !ink) return null;
  const [gateLeft, gateRight] = design.threshold;
  const [stretchLeft, stretchRight] = design.stretch;
  const scaleY = Math.min(0.85, height * 0.69 / drawingSize, (width + 110) / drawingSize);
  const inset = woodland ? 52 : 22;
  const gateWidth = Math.min(width - 36, Math.max(title.width + inset, (gateRight - gateLeft) * scaleY));
  const frameMargin = Math.max(gateLeft - design.bounds[0], design.bounds[1] - gateRight);
  const sideRoom = Math.max(5, (width - gateWidth) / 2 - 8);
  const scaleX = Math.min(scaleY, sideRoom / frameMargin);
  const extraWidth = Math.max(0, gateWidth - (gateRight - gateLeft) * scaleX);
  const segments = [0, stretchLeft, stretchRight, drawingSize];
  const stops = [0, Math.round(stretchLeft * scaleX), Math.round(stretchRight * scaleX + extraWidth),
    Math.round(drawingSize * scaleX + extraWidth)];
  const artWidth = stops[3];
  const artHeight = Math.ceil(drawingSize * scaleY);
  const mapX = (x: number) => {
    const band = x < stretchLeft ? 0 : x < stretchRight ? 1 : 2;
    return stops[band] + (x - segments[band]) * (stops[band + 1] - stops[band]) / (segments[band + 1] - segments[band]);
  };
  const hinge = mapX(gateLeft);
  const centerX = title.x + title.width / 2;
  const centerY = title.y + title.height / 2;
  const groundX = (hinge + mapX(gateRight)) / 2;
  const groundY = design.baseline * scaleY;
  const x = centerX - groundX;
  const y = centerY - groundY;

  const facePath = new Path2D(warpedPath(outline, mapX, scaleY));
  const openingPath = warpedPath(opening, mapX, scaleY);
  const aperture = new Path2D(openingPath);
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const still = surface(artWidth, artHeight, ratio);
  const frame = surface(artWidth, artHeight, ratio);
  const leaf = surface(artWidth, artHeight, ratio);
  if (!still || !frame || !leaf) return null;

  function paintWarp(context: CanvasRenderingContext2D, source: HTMLCanvasElement) {
    const resolution = source.width / drawingSize;
    for (let i = 0; i < 3; i += 1) {
      if (stops[i + 1] <= stops[i]) continue;
      context.drawImage(source, segments[i] * resolution, 0, (segments[i + 1] - segments[i]) * resolution, source.height,
        stops[i], 0, stops[i + 1] - stops[i], artHeight);
    }
  }
  const woodlandSurface = woodland ? surface(drawingSize, drawingSize, 2) : null;
  const drawWoodland = woodlandSurface ? prepareWoodlandSketch() : null;
  const duration = woodland ? woodlandDuration : sketchStyles[style].duration;
  if (woodlandSurface && drawWoodland) {
    drawWoodland(woodlandSurface.context, duration);
    paintWarp(still.context, woodlandSurface.canvas);
  } else if (ink) {
    paintWarp(still.context, ink);

    // The original slab has texture behind the heading. Lift its ink under the sentence.
    still.context.save();
    still.context.clip(facePath);
    still.context.globalCompositeOperation = "destination-out";
    const strip = title.height / 2 + 8;
    const fade = still.context.createLinearGradient(0, groundY - strip, 0, groundY + strip);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(0.28, "rgba(0,0,0,0.65)");
    fade.addColorStop(0.72, "rgba(0,0,0,0.65)");
    fade.addColorStop(1, "transparent");
    still.context.fillStyle = fade;
    still.context.fillRect(0, groundY - strip, artWidth, strip * 2);
    still.context.restore();
  }

  frame.context.drawImage(still.canvas, 0, 0, artWidth, artHeight);
  frame.context.globalCompositeOperation = "destination-out";
  frame.context.fill(aperture);
  leaf.context.clip(facePath);
  leaf.context.fillStyle = paper;
  leaf.context.fillRect(0, 0, artWidth, artHeight);
  leaf.context.drawImage(still.canvas, 0, 0, artWidth, artHeight);

  const artwork = { x, y, artWidth, artHeight, centerX, centerY, hinge, openingPath, aperture,
    frame: frame.canvas, leaf: leaf.canvas, duration };
  if (woodlandSurface && drawWoodland) {
    return { ...artwork, paintSketch(context: CanvasRenderingContext2D, time: number) {
      if (time <= 0) return;
      if (time >= duration) {
        context.drawImage(still.canvas, 0, 0, artWidth, artHeight);
        return;
      }
      woodlandSurface.context.clearRect(0, 0, drawingSize, drawingSize);
      drawWoodland(woodlandSurface.context, time);
      paintWarp(context, woodlandSurface.canvas);
    } };
  }
  if (woodland) return null;

  const mask = surface(drawingSize, drawingSize);
  const warped = surface(artWidth, artHeight, ratio);
  const revealed = surface(artWidth, artHeight, ratio);
  if (!mask || !warped || !revealed) return null;

  const strokes = planSlabStrokes(style);
  const draft = style === "pencil" ? surface(drawingSize, drawingSize) : null;
  const draftPaths = draft ? pencilGuides.map((path) => {
    const guide = document.createElementNS("http://www.w3.org/2000/svg", "path");
    guide.setAttribute("d", path);
    return { path: new Path2D(path), length: guide.getTotalLength() };
  }) : [];

  function paintSketch(context: CanvasRenderingContext2D, time: number) {
    if (!still || !mask || !warped || !revealed || time <= 0) return;
    if (time >= duration) {
      context.drawImage(still.canvas, 0, 0, artWidth, artHeight);
      return;
    }

    if (draft && time < 1800) {
      const pencil = draft.context;
      pencil.clearRect(0, 0, drawingSize, drawingSize);
      pencil.strokeStyle = "#554b3c";
      pencil.lineWidth = 0.86;
      pencil.globalAlpha = 0.31 * Math.min(1, (1800 - time) / 750);
      for (const [i, guide] of draftPaths.entries()) {
        const progress = Math.max(0, Math.min(1, (time - i * 63) / 150));
        if (!progress) continue;
        pencil.setLineDash([guide.length * progress, guide.length]);
        pencil.stroke(guide.path);
      }
      paintWarp(context, draft.canvas);
    }

    const guide = mask.context;
    guide.clearRect(0, 0, drawingSize, drawingSize);
    guide.lineCap = "round";
    guide.lineJoin = "round";
    guide.strokeStyle = "#fff";
    for (const stroke of strokes) {
      if (stroke.start >= time) break;
      sketchStroke(guide, stroke, time);
    }

    // The last wash settles into the tiny untraced pores and specks of the original drawing.
    const settle = Math.max(0, (time - (duration - 250)) / 250);
    guide.save();
    guide.globalCompositeOperation = "destination-over";
    guide.globalAlpha = settle;
    guide.fillStyle = "#fff";
    guide.fillRect(0, 0, drawingSize, drawingSize);
    guide.restore();

    warped.context.clearRect(0, 0, artWidth, artHeight);
    paintWarp(warped.context, mask.canvas);
    const finished = revealed.context;
    finished.clearRect(0, 0, artWidth, artHeight);
    finished.drawImage(still.canvas, 0, 0, artWidth, artHeight);
    finished.globalCompositeOperation = "destination-in";
    finished.drawImage(warped.canvas, 0, 0, artWidth, artHeight);
    finished.globalCompositeOperation = "source-over";
    context.drawImage(revealed.canvas, 0, 0, artWidth, artHeight);
  }

  return { ...artwork, paintSketch };
}
