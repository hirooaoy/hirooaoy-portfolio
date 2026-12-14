import { detailedPencilStrokes, outlinePencilStrokes } from "./portfolio-detailed-pencil";

export const artworkWidth = 600;
export const artworkHeight = 400;
export const illustrationFinishDuration = 125;
// The transparent gap between the illustration and its caption.
export const sceneBottom = 358;

export type IllustrationStroke = {
  path: string;
  width: number;
  delay: number;
  duration: number;
  easing?: string;
};

export const illustrationEntrances = [
  { id: "scribble", name: "Scribble across", detail: "The homepage’s two-pass scribble, from left to right." },
  { id: "pencil", name: "Pencil rows", detail: "Back-and-forth pencil strokes shade the scene from top to bottom." },
  { id: "diagonal", name: "Diagonal shading", detail: "A succession of slanted strokes sweeps across the scene." },
  { id: "crosshatch", name: "Crosshatch", detail: "Sparse diagonal lines come first. A crossing pass fills in the gaps." },
  { id: "island", name: "Island first", detail: "The island appears before the sea, sky, and caption." },
  { id: "horizon", name: "From the horizon", detail: "Strokes spread up and down from where sky meets water." },
  { id: "spiral", name: "Outward spiral", detail: "A continuous stroke circles outward from the middle of the scene." },
  { id: "patchwork", name: "Pencil patches", detail: "Short shaded patches show up around the cat and join together." },
  { id: "ink", name: "Ink then color", detail: "Dark linework comes through first, followed by the color." },
  { id: "caption", name: "Caption first", detail: "The caption writes in before the island scene is shaded upward." },
] as const;

export type IllustrationEntrance = (typeof illustrationEntrances)[number]["id"];

function across(y: number, delay: number, width: number, reverse = false, duration = 350): IllustrationStroke {
  const left = -44;
  const right = artworkWidth + 44;
  const start = reverse ? right : left;
  const end = reverse ? left : right;
  return {
    path: `M ${start} ${y - 6} C ${start + (end - start) / 3} ${y + 12}, ${end - (end - start) / 3} ${y - 13}, ${end} ${y + 5}`,
    width, delay, duration,
  };
}

function diagonal({ width, spacing, delay = 0, reverse = false, stagger = 68 }: {
  width: number;
  spacing: number;
  delay?: number;
  reverse?: boolean;
  stagger?: number;
}): IllustrationStroke[] {
  const travel = 490;
  const count = Math.ceil((artworkWidth + travel + 100) / spacing);
  return Array.from({ length: count + 1 }, (_, index) => {
    const x = -travel - 50 + spacing * index;
    const top = reverse ? artworkWidth - x : x;
    const bottom = reverse ? top - travel : top + travel;
    return {
      path: `M ${top} -44 Q ${(top + bottom) / 2 + 11} 198 ${bottom} 444`,
      width,
      delay: delay + index * stagger,
      duration: 335,
    };
  });
}

function spiral(): IllustrationStroke[] {
  const points = Array.from({ length: 361 }, (_, step) => {
    const progress = step / 360;
    const angle = progress * 13.5 * Math.PI - Math.PI / 3;
    const radius = 375 * progress;
    const x = 313 + Math.cos(angle) * radius;
    const y = 214 + Math.sin(angle) * radius * 0.75;
    return `${step === 0 ? "M" : "L"} ${Math.round(x)} ${Math.round(y)}`;
  });
  return [{ path: points.join(" "), width: 79, delay: 0, duration: 1560, easing: "cubic-bezier(0.5, 0.03, 0.72, 0.72)" }];
}

function patches(): IllustrationStroke[] {
  return [7, 6, 3, 5, 2, 11, 4, 1, 10, 0, 9, 8].map((cell, order) => {
    const left = cell % 4 * 150 - 10;
    const right = left + 170;
    const top = Math.floor(cell / 4) * (artworkHeight / 3);
    return {
      path: `M ${left} ${top + 17} Q ${left + 82} ${top + 27} ${right} ${top + 17} L ${right} ${top + 65} Q ${left + 80} ${top + 59} ${left} ${top + 67} L ${left} ${top + 115} Q ${left + 90} ${top + 125} ${right} ${top + 118}`,
      width: 60,
      delay: order * 76,
      duration: 370,
    };
  });
}

const pencilRows = Array.from({ length: 11 }, (_, row) => across(row * 40, row * 86, 54, row % 2 === 1, 290));

function columnStrokes({ count, bottom, width, stagger, slant = 0 }: {
  count: number;
  bottom: number;
  width: number;
  stagger: number;
  slant?: number;
}): IllustrationStroke[] {
  return Array.from({ length: count }, (_, column) => {
    const x = -slant + (artworkWidth + slant * 2) * column / (count - 1);
    const topX = x - slant;
    const bottomX = x + slant;
    return {
      path: `M ${topX - 7} -35 C ${topX + 8} 100 ${bottomX - 7} ${bottom - 125} ${bottomX + 7} ${bottom}`,
      width, delay: column * stagger, duration: 410,
    };
  });
}

const pencilColumns = columnStrokes({ count: 13, bottom: 435, width: 64, stagger: 95 });
// The rounded scene strokes stop in the transparent gap above the caption.
const steadyPencil = columnStrokes({ count: 17, bottom: 320, width: 78, stagger: 70 });
const slantedPencil = columnStrokes({ count: 21, bottom: 320, width: 78, stagger: 62, slant: 58 });
const shortPencilStrokes = Array.from({ length: 17 }, (_, column) => {
  const x = column * 37.5;
  const delay = column * 78;
  return [
    { path: `M ${x - 6} -22 Q ${x + 8} 42 ${x + 4} 102`, width: 51, delay, duration: 220 },
    { path: `M ${x + 1} 96 Q ${x - 8} 155 ${x - 4} 220`, width: 55, delay: delay + 125, duration: 240 },
    { path: `M ${x - 4} 214 Q ${x + 2} 270 ${x + 5} 323`, width: 71, delay: delay + 240, duration: 252 },
  ];
}).flat();
const pencilSweep: IllustrationStroke[] = [
  { path: "M -181 177 H 781", width: 356, delay: 0, duration: 1440, easing: "ease-in-out" },
];
const horizonPencil = [
  across(126, 0, 42, false, 600),
  ...steadyPencil.map((stroke) => ({ ...stroke, delay: stroke.delay + 510 })),
];

export const illustrationStrokes: Record<Exclude<IllustrationEntrance, "scribble">, IllustrationStroke[]> = {
  pencil: pencilRows,
  diagonal: diagonal({ width: 71, spacing: 79 }),
  crosshatch: [
    ...diagonal({ width: 19, spacing: 100, stagger: 34 }),
    ...diagonal({ width: 71, spacing: 75, delay: 330, reverse: true, stagger: 49 }),
  ],
  island: [
    across(225, 0, 61), across(269, 100, 66, true), across(300, 180, 58),
    across(180, 450, 68, true), across(343, 580, 61, true), across(133, 690, 67),
    across(88, 1010, 65, true), across(43, 1140, 65), across(0, 1260, 59, true),
    across(388, 1390, 57, false, 400),
  ],
  horizon: [127, 88, 167, 50, 207, 11, 247, 286, 326, 365, 401].map((y, index) =>
    across(y, index * 88, 55, index % 2 === 1, index === 0 ? 440 : 300)),
  spiral: spiral(),
  patchwork: patches(),
  ink: diagonal({ width: 88, spacing: 91, delay: 615, stagger: 45 }),
  caption: [
    across(376, 0, 56, false, 620),
    ...[337, 294, 252, 209, 167, 124, 82, 39, -2].map((y, index) =>
      across(y, 550 + index * 91, 57, index % 2 === 0, 310)),
  ],
};

const reverseDiagonal = diagonal({ width: 88, spacing: 91, reverse: true, stagger: 45 });
const inkPatterns = { ...illustrationStrokes, "reverse-diagonal": reverseDiagonal };
type InkPattern = keyof typeof inkPatterns;

export const illustrationInkEntrances = [
  { id: "slower", name: "Slow original", detail: "Pencil rows lead into a slower diagonal color pass.", ink: "pencil", inkDuration: 1550, color: "ink", colorStart: 900, colorDuration: 2350 },
  { id: "hold", name: "Ink, pause, color", detail: "The full sketch holds for a beat before back-and-forth shading adds color.", ink: "pencil", inkDuration: 1420, color: "pencil", colorStart: 1790, colorDuration: 1630 },
  { id: "island", name: "Island first", detail: "Both passes begin with the island and leave the sky and caption for later.", ink: "island", inkDuration: 1770, color: "island", colorStart: 1330, colorDuration: 2090 },
  { id: "horizon", name: "From the horizon", detail: "Ink and color spread in alternating strokes above and below the horizon.", ink: "horizon", inkDuration: 1500, color: "horizon", colorStart: 1250, colorDuration: 1980 },
  { id: "spiral", name: "Spiral wash", detail: "Diagonal pen strokes lead into a color wash that opens from the middle.", ink: "diagonal", inkDuration: 1470, color: "spiral", colorStart: 1240, colorDuration: 1940 },
  { id: "crosshatch", name: "Cross-shaded color", detail: "Thin stripes of color cross over the sketch before a second pass fills the gaps.", ink: "pencil", inkDuration: 1480, color: "crosshatch", colorStart: 1250, colorDuration: 2190 },
  { id: "patches", name: "Little patches", detail: "Short strokes collect around the cat, then the colored patches join up.", ink: "patchwork", inkDuration: 1640, color: "patchwork", colorStart: 1290, colorDuration: 2030 },
  { id: "caption", name: "Caption leads", detail: "The caption writes in first. The drawing rises above it before color sweeps down.", ink: "caption", inkDuration: 1880, color: "pencil", colorStart: 1580, colorDuration: 1830 },
  { id: "opposite", name: "Opposite corners", detail: "Ink sweeps from the left, then color comes back from the right.", ink: "diagonal", inkDuration: 1550, color: "reverse-diagonal", colorStart: 1290, colorDuration: 2010 },
  { id: "wash", name: "Soft watercolor", detail: "Color fades in across the scene while the pencil is still drawing.", ink: "pencil", inkDuration: 1550, color: "wash", colorStart: 450, colorDuration: 1600 },
] as const satisfies readonly {
  id: string;
  name: string;
  detail: string;
  ink: InkPattern;
  inkDuration: number;
  color: InkPattern | "wash";
  colorStart: number;
  colorDuration: number;
}[];

type PencilColorPreset = {
  strokes: IllustrationStroke[];
  drawDuration: number;
  outlineOnly?: boolean;
  captionFadeDuration?: number;
};

type IllustrationTiming = {
  delay: number;
  duration: number;
  easing?: string;
};

const pencilCaptionDuration = 320;
const pencilFadeDuration = 780;
const contourTiming = {
  draw: 990,
  finish: 165,
  caption: 250,
  color: 550,
  colorEase: "cubic-bezier(0.26, 0.19, 0.5, 0.86)",
};
const outlineTiming = { colorLead: 65, caption: 215, color: 720, back: 570 };

const pencilColorPresets = {
  "pencil-and-color": { strokes: pencilRows.slice(0, -1), drawDuration: 875 },
  "pencil-island-first": { strokes: illustrationStrokes.island.slice(0, -1), drawDuration: 1000 },
  "pencil-horizon-out": { strokes: illustrationStrokes.horizon.slice(0, -1), drawDuration: 820 },
  "pencil-left-to-right": { strokes: pencilColumns, drawDuration: 930 },
  "pencil-caption-last": { strokes: illustrationStrokes.caption.slice(1), drawDuration: 890 },
  "pencil-caption-slanted": { strokes: slantedPencil, drawDuration: 970 },
  "pencil-caption-short-strokes": { strokes: shortPencilStrokes, drawDuration: 1050 },
  "pencil-caption-sweep": { strokes: pencilSweep, drawDuration: 860 },
  "pencil-caption-horizon": { strokes: horizonPencil, drawDuration: 1050 },
  "pencil-detail-contours": { strokes: detailedPencilStrokes.contourFirst, drawDuration: contourTiming.draw },
  "pencil-detail-downward": { strokes: detailedPencilStrokes.fineDownstrokes, drawDuration: 1200 },
  "pencil-detail-shore": { strokes: detailedPencilStrokes.shorelineFirst, drawDuration: 1320 },
  "pencil-detail-cat": { strokes: detailedPencilStrokes.catAndCampfire, drawDuration: 1380 },
  "pencil-detail-hatching": { strokes: detailedPencilStrokes.pencilHatching, drawDuration: 1350 },
  "pencil-outline-island": { strokes: outlinePencilStrokes.island, drawDuration: 640, outlineOnly: true },
  "pencil-outline-palm": { strokes: outlinePencilStrokes.palm, drawDuration: 655, outlineOnly: true },
  "pencil-outline-cat": { strokes: outlinePencilStrokes.cat, drawDuration: 675, outlineOnly: true },
  "pencil-outline-horizon": { strokes: outlinePencilStrokes.horizon, drawDuration: 625, outlineOnly: true, captionFadeDuration: 2600 },
  "pencil-outline-sweep": { strokes: outlinePencilStrokes.sweep, drawDuration: 650, outlineOnly: true },
} satisfies Record<string, PencilColorPreset>;

export type PencilColorEntrance = keyof typeof pencilColorPresets;
export type IllustrationInkEntrance = (typeof illustrationInkEntrances)[number]["id"] | PencilColorEntrance;

export function lastStrokeEnd(strokes: IllustrationStroke[]) {
  return Math.max(...strokes.map(({ delay, duration }) => delay + duration));
}

function timeStrokes(strokes: IllustrationStroke[], start: number, duration: number) {
  const firstDelay = Math.min(...strokes.map((stroke) => stroke.delay));
  const scale = duration / (lastStrokeEnd(strokes) - firstDelay);
  return strokes.map((stroke) => ({
    ...stroke,
    delay: start + Math.round((stroke.delay - firstDelay) * scale),
    duration: Math.round(stroke.duration * scale),
  }));
}

export function getPencilColorPlan(id: PencilColorEntrance) {
  const { strokes, drawDuration, outlineOnly, captionFadeDuration }: PencilColorPreset = pencilColorPresets[id];
  const linework = timeStrokes(strokes, 0, drawDuration);
  const contour = id === "pencil-detail-contours";
  const quickSketch = contour || outlineOnly;
  const lastGuideEnd = lastStrokeEnd(linework);
  const sceneFinish = contour
    ? { delay: lastGuideEnd - contourTiming.finish, duration: contourTiming.finish, easing: "ease-in-out" }
    : undefined;
  const sceneEnd = quickSketch ? lastGuideEnd : lastGuideEnd + illustrationFinishDuration;
  const captionDuration = outlineOnly ? outlineTiming.caption : contour ? contourTiming.caption : pencilCaptionDuration;
  const captionStroke = captionFadeDuration ? undefined : {
    path: "M 147 374 Q 303 372 460 374",
    width: 24,
    delay: sceneEnd,
    duration: captionDuration,
  };
  const captionFade = captionFadeDuration
    ? { delay: sceneEnd, duration: captionFadeDuration, easing: "ease-in-out" }
    : undefined;
  return {
    linework,
    outlineOnly,
    sceneFinish,
    captionStroke,
    captionFade,
    pencilFade: {
      delay: outlineOnly ? sceneEnd - outlineTiming.colorLead : sceneEnd + captionDuration,
      duration: outlineOnly ? outlineTiming.color : contour ? contourTiming.color : pencilFadeDuration,
      easing: quickSketch ? contourTiming.colorEase : undefined,
      backDuration: outlineOnly ? outlineTiming.back : undefined,
    },
  };
}

function isPencilColorEntrance(id: IllustrationInkEntrance): id is PencilColorEntrance {
  return Object.hasOwn(pencilColorPresets, id);
}

export function getIllustrationInkPlan(id?: IllustrationInkEntrance): {
  linework: IllustrationStroke[];
  color: IllustrationStroke[];
  outlineOnly?: boolean;
  captionStroke?: IllustrationStroke;
  captionFade?: IllustrationTiming;
  sceneFinish?: IllustrationTiming;
  wash?: IllustrationTiming;
  pencilFade?: IllustrationTiming;
} {
  if (id && isPencilColorEntrance(id)) return { ...getPencilColorPlan(id), color: [] };

  const preset = illustrationInkEntrances.find((entry) => entry.id === id);
  if (!preset) return { linework: illustrationStrokes.pencil, color: illustrationStrokes.ink };

  return {
    linework: timeStrokes(inkPatterns[preset.ink], 0, preset.inkDuration),
    color: preset.color === "wash" ? [] : timeStrokes(inkPatterns[preset.color], preset.colorStart, preset.colorDuration),
    wash: preset.color === "wash" ? { delay: preset.colorStart, duration: preset.colorDuration, easing: "ease-in-out" } : undefined,
  };
}
