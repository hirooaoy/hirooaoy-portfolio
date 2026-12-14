export const warmthTreatments = {
  terracotta: { name: "Terracotta", description: "A soft burnt orange on the word warmth." },
  "amber-underline": { name: "Amber Underline", description: "Amber text with a fine underline." },
  "peach-wash": { name: "Peach Wash", description: "Hover over warmth to reveal rust-colored text and a light peach highlight." },
  "color-bloom": { name: "Color Bloom", description: "Hover over warmth to watch the text turn soft orange." },
  "drawn-underline": { name: "Drawn Underline", description: "A small orange line draws itself under the word once." },
} as const;

export type WarmthTreatment = keyof typeof warmthTreatments;

export const homeWarmthTreatment = "color-bloom" satisfies WarmthTreatment;
