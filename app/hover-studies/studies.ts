export const studies = [
  { id: "change-of-hand", name: "Change of hand" },
  { id: "line-break", name: "Line break" },
  { id: "ink-reversal", name: "Ink reversal" },
] as const;

export type HoverStudy = (typeof studies)[number];
