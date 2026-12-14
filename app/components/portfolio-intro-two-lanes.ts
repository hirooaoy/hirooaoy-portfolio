import type { Point } from "./portfolio-intro-timeline";

export const twoLanesStart = 280;
export const twoLanesEnd = 1610;

export function twoLanesPositions(from: Point, to: Point, em: number, lifts: boolean) {
  if (!lifts) return [{ ...from, at: 530 }, { ...to, at: 1210 }];

  const raised = { x: to.x, y: to.y - em * 1.18 };
  return [
    { ...from, at: twoLanesStart },
    {
      x: from.x + (raised.x - from.x) * 0.12,
      y: from.y + (raised.y - from.y) * 0.12 - em * 0.56,
      at: twoLanesStart + (1190 - twoLanesStart) * 0.34,
    },
    { ...raised, at: 1190 },
    { ...raised, at: 1210 },
    { ...to, at: twoLanesEnd },
  ];
}
