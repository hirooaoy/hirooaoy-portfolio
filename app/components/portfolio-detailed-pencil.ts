import guideData from "./portfolio-pencil-guides.json";
import type { IllustrationStroke } from "./portfolio-illustration-entrances";
import { contourFlameStrokes } from "./portfolio-pencil-flame";
import { pencilCatOutline } from "./portfolio-painted-cat-outline";

type Region = keyof typeof guideData;
type Point = number[];
type Guide = {
  center: Point;
  length: number;
  points: Point[];
  width: number;
  shading?: boolean;
};
type Order = (point: Point) => number;
type Stage = [region: Region, start: number, spread: number, order?: Order];

// Centerline traces and short shading guides sampled from boat-cartoon-transparent.png in the 600 × 400 viewBox.
const guides: Record<Region, Guide[]> = guideData;
const fromLeft: Order = ([x]) => x;
const fromTop: Order = ([, y]) => y;
const fromBottom: Order = ([, y]) => -y;
const aroundIsland: Order = ([x, y]) =>
  (Math.atan2((y - 244) / 50, (x - 287) / 240) + 3 * Math.PI) % (2 * Math.PI);

function trace(guide: Guide, delay: number, order: Order): IllustrationStroke {
  const { points, length, width } = guide;
  const ordered = order(points[0]) <= order(points[points.length - 1]) ? points : [...points].reverse();
  return {
    path: `M ${ordered.map(([x, y]) => `${x} ${y}`).join(" L ")}`,
    width,
    delay,
    duration: Math.min(410, 72 + length * 2.8),
  };
}

function traceStage(source: Guide[], start: number, spread: number, order = fromLeft): IllustrationStroke[] {
  const ordered = [...source].sort((a, b) =>
    Number(Boolean(a.shading)) - Number(Boolean(b.shading)) || order(a.center) - order(b.center));
  return ordered.map((guide, index) => trace(guide, start + spread * index / Math.max(1, ordered.length - 1), order));
}

function stageStrokes(stages: Stage[]): IllustrationStroke[] {
  return stages.flatMap(([region, start, spread, order]) => traceStage(guides[region], start, spread, order));
}

const contourFirst = [
  ...stageStrokes([
    ["horizon", 0, 700],
    ["shore", 150, 1280, aroundIsland],
    ["palm", 500, 720, fromTop],
    ["cat", 800, 710, fromTop],
    ["stumps", 990, 790],
    ["campfire", 1450, 370],
    ["water", 990, 1140, fromTop],
  ]),
  ...contourFlameStrokes.map((stroke) => ({ ...stroke, width: stroke.width + 2 })),
];

const downstrokes: IllustrationStroke[] = Array.from({ length: 30 }, (_, index) => {
  const x = index * 20.5;
  const top = x > 405 && x < 515 ? 84 : 122;
  const drift = Math.sin(index * 2.35) * 5;
  return {
    path: `M ${x} ${top} C ${x + drift} 170 ${x - drift} 247 ${x + drift / 2} 335`,
    width: 8 + index % 3 * 2,
    delay: index * 66,
    duration: 420,
  };
});
const fineDownstrokes = [
  ...downstrokes,
  ...Object.values(guides).flatMap((region) => region.map((guide) => {
    const [x, y] = guide.center;
    return trace(guide, x * 3.3 + (y - 80) * 1.8 + (guide.shading ? 130 : 0), fromTop);
  })),
];

const shorelineFirst = stageStrokes([
  ["shore", 0, 1080, aroundIsland],
  ["water", 570, 1290, fromBottom],
  ["stumps", 1000, 710],
  ["ash", 1250, 1110],
  ["palm", 1420, 700, fromBottom],
  ["cat", 1640, 470],
  ["campfire", 1810, 240],
  ["horizon", 1810, 610],
]);

const catAndCampfire = stageStrokes([
  ["cat", 0, 520, fromTop],
  ["campfire", 90, 425],
  ["palm", 450, 750, fromBottom],
  ["stumps", 740, 790, (point) => -fromLeft(point)],
  ["shore", 870, 1530, aroundIsland],
  ["ash", 1190, 1290, (point) => -fromLeft(point)],
  ["horizon", 1760, 620],
  ["water", 1800, 765, fromTop],
]);

const ashHatches: IllustrationStroke[] = Array.from({ length: 32 }, (_, index) => {
  const column = Math.floor(index / 4);
  const row = index % 4;
  const x = 76 + column * 36 + (row % 2) * 5;
  const y = 212 + row * 17;
  return {
    path: `M ${x} ${y + 10} Q ${x + 11} ${y + 2} ${x + 25} ${y - 8}`,
    width: 4.5,
    delay: index * 22,
    duration: 160,
  };
});

const pencilHatching = [
  ...ashHatches,
  ...stageStrokes([
    ["ash", 80, 1320, (point) => fromLeft(point) * 0.58 + fromTop(point)],
    ["stumps", 550, 980],
    ["shore", 860, 1400, aroundIsland],
    ["cat", 1160, 510],
    ["campfire", 1300, 560],
    ["palm", 1410, 760, fromBottom],
    ["water", 1780, 875, fromBottom],
    ["horizon", 1850, 720],
  ]),
];

export const outlineCatStroke: IllustrationStroke = { path: pencilCatOutline, width: 1.25, delay: 0, duration: 370 };

export const quietFlameStroke = contourFlameStrokes[0];

function principalGuides(region: Region, count: number) {
  return guides[region].filter(({ shading }) => !shading).slice(0, count);
}

const islandRim = [
  ...principalGuides("shore", 11),
  // This trace follows the far left curve of the shore, beside the ash patch.
  ...guides.ash.filter(({ center, length }) => center[0] < 80 && length > 80),
];
const palmEdges = principalGuides("palm", 6);
const horizonEdges = principalGuides("horizon", 8);
const smallWaves = principalGuides("water", 4);
const stumpEdges = principalGuides("stumps", 3);
const firewoodEdge = principalGuides("campfire", 1);

function outlineStage(source: Guide[], start: number, spread: number, order = fromLeft) {
  return traceStage(source, start, spread, order).map((stroke) => ({ ...stroke, width: Math.min(4.3, stroke.width) }));
}

function catAndFireOutlines(start: number) {
  return [
    { ...outlineCatStroke, width: outlineCatStroke.width + 2, delay: start },
    { ...quietFlameStroke, width: quietFlameStroke.width + 2, delay: start + 135, duration: 245 },
    ...outlineStage(firewoodEdge, start + 66, 0),
  ];
}

export const outlinePencilStrokes = {
  island: [
    ...outlineStage(islandRim, 0, 555, aroundIsland),
    ...outlineStage(palmEdges, 350, 300, fromBottom),
    ...outlineStage(horizonEdges.slice(0, 4), 490, 350),
    ...outlineStage(stumpEdges, 605, 185),
    ...outlineStage(smallWaves.slice(0, 2), 725, 128),
    ...catAndFireOutlines(620),
  ],
  palm: [
    ...outlineStage(palmEdges, 0, 370, fromBottom),
    ...outlineStage(islandRim, 287, 575, aroundIsland),
    ...outlineStage(horizonEdges.slice(0, 4), 472, 270),
    ...outlineStage(stumpEdges.slice(0, 2), 670, 165),
    ...catAndFireOutlines(680),
  ],
  cat: [
    ...catAndFireOutlines(0),
    ...outlineStage(islandRim, 275, 560, aroundIsland),
    ...outlineStage(palmEdges.slice(0, 5), 260, 395, fromBottom),
    ...outlineStage(stumpEdges, 560, 225),
    ...outlineStage(horizonEdges.slice(0, 4), 660, 243),
  ],
  horizon: [
    ...outlineStage(horizonEdges, 0, 410),
    ...outlineStage(smallWaves, 205, 490),
    ...outlineStage(islandRim, 329, 529, aroundIsland),
    ...outlineStage(palmEdges, 488, 322, fromBottom),
    ...catAndFireOutlines(699),
  ],
  sweep: [
    ...outlineStage([...islandRim, ...smallWaves, ...stumpEdges, ...palmEdges, ...horizonEdges.slice(0, 4)], 0, 835),
    ...catAndFireOutlines(650),
  ],
};

export const detailedPencilStrokes = {
  contourFirst,
  fineDownstrokes,
  shorelineFirst,
  catAndCampfire,
  pencilHatching,
};
