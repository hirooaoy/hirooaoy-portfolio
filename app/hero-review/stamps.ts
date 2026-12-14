// Crop centers and diameters in reference-paper.webp.
const crops = {
  petals: [245, 204, 95],
  pinwheel: [250, 391, 87],
  stairs: [1348, 384, 91],
  flower: [2306, 1040, 85],
  sprout: [792, 1326, 90],
  waves: [2320, 1428, 100],
  tiles: [2466, 1146, 91],
  rings: [838, 501, 83],
  star: [833, 1407, 95],
  window: [261, 944, 88],
} as const;

type Stamp = readonly [crop: keyof typeof crops, x: number, y: number];

export const stampLayouts = {
  paper: [],
  open: [
    ["petals", 13, 19],
    ["stairs", 23, 26],
    ["flower", 89, 74],
    ["waves", 80, 85],
    ["sprout", 15, 79],
    ["tiles", 88, 21],
  ],
  cobalt: [
    ["pinwheel", 11, 21],
    ["stairs", 18, 29],
    ["window", 7, 61],
    ["rings", 24, 83],
    ["waves", 84, 18],
    ["tiles", 92, 23],
    ["flower", 91, 77],
    ["star", 80, 84],
  ],
  warm: [],
  ink: [
    ["stairs", 13, 22],
    ["flower", 88, 23],
    ["window", 13, 78],
    ["waves", 87, 78],
  ],
} satisfies Record<string, Stamp[]>;

export function getStampCrop(name: keyof typeof crops) {
  const [centerX, centerY, size] = crops[name];
  const width = 2928;
  const height = 1518;

  return {
    size: `${width / size * 100}% ${height / size * 100}%`,
    position: `${(centerX - size / 2) / (width - size) * 100}% ${(centerY - size / 2) / (height - size) * 100}%`,
  };
}
