import type { CatPose } from "./cat-motion";

export type WallRigPose = {
  reach: number;
  tuck: number;
  compress: number;
  landing: number;
  side: number;
  reverse?: number;
  openingStep?: number;
  stepIn?: number;
  turnPose?: number;
};

export const strideOffsets = [0.48, 0.7, 0, 0.22];

export const seatedBody = [
  [134, 339],
  [143, 287, 184, 240, 212, 214],
  [248, 203, 323, 207, 347, 236],
  [364, 259, 369, 306, 359, 331],
  [372, 347, 370, 380, 355, 407],
  [377, 414, 395, 436, 377, 448],
  [356, 465, 302, 459, 272, 458],
  [224, 464, 171, 459, 151, 438],
  [129, 415, 124, 380, 134, 339],
];
const seatedLeftBody = [
  [56, 343],
  [60, 294, 82, 249, 112, 226],
  [144, 206, 199, 209, 227, 235],
  [252, 265, 275, 310, 279, 343],
  [285, 371, 284, 403, 270, 425],
  [289, 441, 265, 456, 244, 457],
  [220, 464, 170, 457, 136, 457],
  [97, 460, 69, 445, 55, 420],
  [42, 393, 45, 365, 56, 343],
];

export const seatedFeet = [
  { rootX: 181, rootY: 378, x: 246, y: 433 },
  { rootX: 320, rootY: 342, x: 359, y: 433 },
  { rootX: 176, rootY: 385, x: 258, y: 441 },
  { rootX: 304, rootY: 353, x: 324, y: 445 },
];
const seatedLeftFeet = [
  { rootX: 230, rootY: 378, x: 178, y: 434 },
  { rootX: 89, rootY: 348, x: 67, y: 432 },
  { rootX: 245, rootY: 389, x: 205, y: 442 },
  { rootX: 110, rootY: 357, x: 91, y: 446 },
];

const mix = (start: number, end: number, amount: number) => start + (end - start) * amount;

type DrawnBeat = {
  at: number;
  shoulderLift?: number;
  hipLift?: number;
  headReach?: number;
  headLift?: number;
  headPitch?: number;
  look?: number;
  forepawReach?: number;
  forepawLift?: number;
  hindpawReach?: number;
  hindpawLift?: number;
  tailLift?: number;
};

// Turn the gaze first, plant the near forepaw, then bring the opposite hind paw through.
const openingStepDrawing: DrawnBeat[] = [
  { at: 0 },
  { at: 0.22 },
  { at: 0.34, headReach: 5, headLift: 3, headPitch: 2, look: 0.24 },
  {
    at: 0.48, shoulderLift: 9, hipLift: 3, headReach: 17, headLift: 10, headPitch: 4, look: 0.52,
    forepawReach: 23, forepawLift: 27, tailLift: 10,
  },
  {
    at: 0.64, shoulderLift: 12, hipLift: 8, headReach: 20, headLift: 11, look: 0.35,
    forepawReach: 30, hindpawReach: 6, hindpawLift: 8, tailLift: 22,
  },
  {
    at: 0.81, shoulderLift: 6, hipLift: 14, headReach: 10, headLift: 5, headPitch: -2, look: 0.14,
    forepawReach: 14, hindpawReach: 19, hindpawLift: 22, tailLift: 23,
  },
  { at: 1 },
];

// Look ahead, put out one forepaw, then bring the opposite hind paw through.
const firstStepDrawing: DrawnBeat[] = [
  { at: 0 },
  { at: 0.14, shoulderLift: 3, headReach: 18, headLift: 11, headPitch: 5, look: 0.5, forepawReach: 13, forepawLift: 10 },
  {
    at: 0.34, shoulderLift: 17, hipLift: 5, headReach: 23, headLift: 15, headPitch: 6, look: 0.36,
    forepawReach: 32, forepawLift: 38, tailLift: 21,
  },
  {
    at: 0.60, shoulderLift: 8, hipLift: 14, headReach: 10, headLift: 7, headPitch: -2, look: 0.12,
    forepawReach: 26, hindpawReach: 13, hindpawLift: 25, tailLift: 29,
  },
  {
    at: 0.82, shoulderLift: 3, hipLift: 6, headReach: 4, forepawReach: 7,
    hindpawReach: 16, hindpawLift: 8, tailLift: 12,
  },
  { at: 1 },
];

// The brace follows the same contours in either direction, including an interrupted turn.
const turnDrawing: DrawnBeat[] = [
  { at: 0 },
  { at: 0.15, shoulderLift: -13, hipLift: -10, headLift: -7, headPitch: -5, tailLift: 12 },
  {
    at: 0.33, shoulderLift: -18, hipLift: -14, headReach: 6, headLift: 3,
    forepawReach: 16, forepawLift: 19, hindpawReach: 4, hindpawLift: 3, tailLift: 28,
  },
  {
    at: 0.5, shoulderLift: -14, hipLift: -8, headReach: 8, headLift: 8, look: 0.13,
    forepawReach: 19, forepawLift: 29, hindpawReach: 8, hindpawLift: 13, tailLift: 36,
  },
];

type BeatPart = Exclude<keyof DrawnBeat, "at">;
const idleBeat = () => 0;

function beatSlope(part: BeatPart, current: DrawnBeat, before?: DrawnBeat, after?: DrawnBeat) {
  if (!before || !after) return 0;
  const value = current[part] ?? 0;
  const incoming = (value - (before[part] ?? 0)) / (current.at - before.at);
  const outgoing = ((after[part] ?? 0) - value) / (after.at - current.at);
  // Carry motion through intermediate drawings and ease to zero at each reversal.
  return incoming * outgoing > 0 ? 2 / (1 / incoming + 1 / outgoing) : 0;
}

function sampleDrawing(beats: DrawnBeat[], progress?: number, carryMotion = false): (part: BeatPart) => number {
  if (progress === undefined || progress <= 0) return idleBeat;
  const last = beats[beats.length - 1];
  if (progress >= last.at) return (part) => last[part] ?? 0;
  const nextIndex = beats.findIndex((beat) => beat.at > progress);
  const from = beats[nextIndex - 1];
  const to = beats[nextIndex];
  const span = to.at - from.at;
  const position = (progress - from.at) / span;
  const amount = position * position * (3 - 2 * position);
  return (part) => {
    const value = mix(from[part] ?? 0, to[part] ?? 0, amount);
    if (!carryMotion) return value;
    const startSlope = beatSlope(part, from, beats[nextIndex - 2], to);
    const endSlope = beatSlope(part, to, from, beats[nextIndex + 1]);
    return value + span * position * (1 - position) * (startSlope * (1 - position) - endSlope * position);
  };
}

export function wallCatDrawing(pose: CatPose, phase: number, pace: number, wall: WallRigPose) {
  const { side: routeSide, reverse = 0, tuck, reach, compress, landing, openingStep, stepIn, turnPose } = wall;
  const { alert, crouch, stride } = pose;
  const stepDrawing = openingStep === undefined
    ? sampleDrawing(firstStepDrawing, stepIn)
    : sampleDrawing(openingStepDrawing, openingStep, true);
  const turnBrace = turnPose === undefined ? undefined : Math.min(turnPose, 1 - turnPose);
  const pivotDrawing = sampleDrawing(turnDrawing, turnBrace);
  const stepStrength = Math.min(1, alert * 1.25);
  const gesture = (part: BeatPart) => stepDrawing(part) * stepStrength + pivotDrawing(part);
  const seatStage = (start: number, end: number) => {
    const progress = Math.max(0, Math.min(1, (crouch - start) / (end - start)));
    return progress * progress * (3 - 2 * progress);
  };
  // Plant the front feet first. The hips come down and the tail folds in last.
  const haunches = seatStage(0.15, 0.88);
  const frontFeet = seatStage(0.02, 0.58);
  const hindFeet = seatStage(0.19, 0.9);
  const chestLift = seatStage(0.25, 0.93);
  const tailRest = seatStage(0.45, 1);
  const walkSide = mix(routeSide, 1 - routeSide, reverse);
  const walkFacing = Math.cos(walkSide * Math.PI);
  const side = mix(walkSide, routeSide, seatStage(0.36, 0.9));
  const facing = Math.cos(side * Math.PI);
  const chest = Math.sin(side * Math.PI);
  const airborne = Math.max(tuck, reach);
  const step = phase * Math.PI * 2;
  const gait = pace * (1 - crouch) * (1 - airborne * 0.92) * (1 - compress * 0.54);
  const bob = Math.cos(step * 2) * 8 * gait;
  const hipY = 326 + bob + compress * 43 - reach * 15 - tuck * 16 - gesture("hipLift");
  const shoulderY = 313 - bob * 0.45 + compress * 31 - reach * 39 - tuck * 13 + landing * 17 - gesture("shoulderLift");
  const hipX = 204 - facing * (85 + reach * 14 - tuck * 14);
  const shoulderX = 204 + facing * (63 + reach * 31 - tuck * 8);
  const sit = (standing: number, right: number, left: number, amount = haunches) =>
    mix(standing, mix(right, left, routeSide), amount);

  // Draw the back and chest in screen order. The back stays round when the
  // shoulders come forward, so the turn never squashes the whole silhouette.
  const center = (hipX + shoulderX) / 2;
  const halfWidth = 134 - chest * 28 + reach * 11 - tuck * 7 + compress * 5;
  const left = center - halfWidth;
  const right = center + halfWidth;
  const leftY = mix(hipY, shoulderY, side);
  const rightY = mix(shoulderY, hipY, side);
  const lowerLeft = Math.min(435, leftY + 97 + tuck * 13);
  const lowerRight = Math.min(434, rightY + 95 + tuck * 15);
  const chestLine = [
    [left, leftY + 2],
    [left - 2, leftY - 65, left + 40, leftY - 97, left + 100, leftY - 76],
    [center + 14, rightY - 71, right - 58, rightY - 79, right - 24, rightY - 40],
    [right - 5, rightY - 28, right + 7, rightY + 10, right, rightY + 35],
    [right - 10, rightY + 63, right - 29, lowerRight - 8, right - 54, lowerRight],
    [right - 83, lowerRight + 9, center + 16, lowerLeft + 4, center - 9, lowerLeft],
    [center - 37, lowerLeft + 2, left + 46, lowerLeft, left + 26, lowerLeft - 21],
    [left + 10, lowerLeft - 35, left - 1, leftY + 52, left - 3, leftY + 32],
    [left - 5, leftY + 19, left - 3, leftY + 9, left, leftY + 2],
  ];
  const body = chestLine.map((segment, index) => {
    const coordinates = segment.map((value, point) => sit(value, seatedBody[index][point], seatedLeftBody[index][point]));
    return `${index ? "C" : "M"} ${coordinates.join(" ")}`;
  }).join(" ") + " Z";

  const headX = sit(shoulderX + facing * (19 + reach * 8), 289, 143, chestLift)
    + walkFacing * gesture("headReach");
  const headY = sit(shoulderY - 42 + bob * 0.3 - tuck * 5, 210, 208, chestLift)
    - gesture("headLift");
  const headTurn = (5 + Math.sin(step) * 4 * gait - reach * 14 + compress * 10 - tuck * 11 + landing * 7) * facing;
  const headTilt = headTurn * (1 - chestLift) + walkFacing * gesture("headPitch");
  const head = `translate(${headX + 42} ${headY + 37}) rotate(${headTilt}) translate(-331 -247)`;
  const heading = mix(facing * (1 - chestLift), walkFacing, Math.min(1, gesture("look")));

  const tailWave = Math.sin(step - 0.55) * 23 * gait - reach * 41 + tuck * 22 + compress * 19 - landing * 37;
  const tailTip = 204 - facing * (164 + reach * 12) - chest * 63;
  const tailLift = gesture("tailLift");
  const tail = `M ${sit(hipX - facing * 44, 174, 229)} ${sit(hipY + 18, 426, 428)}
    C ${sit(tailTip + facing * 21, 119, 281, tailRest)} ${sit(hipY + 21 + tuck * 23, 444, 453, tailRest)}
      ${sit(tailTip - facing * 32, 42, 359, tailRest)} ${sit(hipY - 24, 451, 450, tailRest)}
      ${sit(tailTip - facing * 20, 26, 378, tailRest)} ${sit(hipY - 70 + tailWave, 416, 423, tailRest) - tailLift * 0.6}
    Q ${sit(tailTip - facing * 16, 17, 394, tailRest)} ${sit(hipY - 98 + tailWave, 391, 406, tailRest) - tailLift * 0.92}
      ${sit(tailTip + facing * 4, 33, 382, tailRest)} ${sit(hipY - 110 + tailWave, 374, 392, tailRest) - tailLift}`;

  const paws = strideOffsets.map((offset, index) => {
    const foreleg = index % 2 === 1;
    const far = index < 2;
    const spread = far ? -1 : 1;
    const sideOffset = far ? 12 : -9;
    const cycle = (phase + offset) % 1;
    const swingTime = Math.max(0, (cycle - 0.59) / 0.41);
    const swing = swingTime * swingTime * (3 - 2 * swingTime);
    const sweep = cycle < 0.59 ? 1 - 2 * cycle / 0.59 : 2 * swing - 1;
    const stepLift = Math.sin(swingTime * Math.PI) ** 2 * 46 * gait;
    const joint = foreleg ? shoulderX : hipX;
    const legSpread = chest * (foreleg ? 43 : 57) * spread;
    const jointX = joint + sideOffset * facing + legSpread;
    const jointY = (foreleg ? shoulderY : hipY) + (far ? 8 : 16);
    const plantedY = foreleg ? mix(far ? 431 : 449, 449, landing) : far ? 431 : 449;
    const forepawReach = far ? 48 : 67;
    const extendedX = jointX + (foreleg ? 12 + reach * forepawReach + landing * 27 : -16 - reach * 42 - compress * 21) * facing;
    const trailingPaw = foreleg ? 0 : landing * (1 - compress) * (far ? 22 : 34);
    const extendedY = plantedY - stepLift - reach * (foreleg ? 36 * (1 - landing) : 10) - trailingPaw;
    const foldedX = 204 + (foreleg ? 58 : -52) * facing + legSpread;
    const foldedY = foreleg ? 369 + (far ? -9 : 4) : 394 + (far ? -8 : 2);
    const rightSit = seatedFeet[index];
    const leftSit = seatedLeftFeet[index];
    const rootX = sit(jointX, rightSit.rootX, leftSit.rootX);
    const rootY = sit(jointY, rightSit.rootY, leftSit.rootY);
    const toe = mix(extendedX + sweep * facing * 43 * gait * stride, foldedX, tuck);
    const plant = foreleg ? frontFeet : hindFeet;
    const leadingPaw = foreleg && !far;
    const diagonalPaw = !foreleg && far;
    const pawReach = leadingPaw ? gesture("forepawReach") : diagonalPaw ? gesture("hindpawReach") : 0;
    const pawLift = leadingPaw ? gesture("forepawLift") : diagonalPaw ? gesture("hindpawLift") : 0;
    const footX = sit(Math.max(20, Math.min(388, toe)), rightSit.x, leftSit.x, plant) + walkFacing * pawReach;
    const footY = sit(mix(extendedY, foldedY, tuck), rightSit.y, leftSit.y, plant) - pawLift;
    const wristX = (rootX + footX) / 2 + facing * (foreleg ? -16 : 27) * (1 + tuck * 0.6);
    const wristY = (rootY + footY) / 2 + (foreleg ? 5 : -11) - tuck * 22;
    return `M ${rootX} ${rootY} Q ${wristX} ${wristY} ${footX - 9 * facing} ${footY - 3} L ${footX} ${footY}`;
  });

  return { body, head, heading, tail, paws };
}
