type DepartureGesture = {
  frontStep?: number;
  headTurn?: number;
  hop?: number;
  pitch?: number;
  reach?: number;
  shake?: number;
  stride?: number;
  stretch?: number;
};

export type CatDeparture = {
  name: string;
  description: string;
  advance?: (time: number) => number;
  gesture?: (time: number, hopStrength: number) => DepartureGesture;
  path?: (progress: number) => { x: number; y: number };
};

const unit = (value: number) => Math.min(1, Math.max(0, value));

function pulse(time: number, start: number, end: number) {
  return Math.sin(Math.PI * unit((time - start) / (end - start))) ** 2;
}

function pause(time: number, start: number, end: number, position: number) {
  if (time < start) return time / start * position;
  if (time < end) return position;
  return position + (1 - position) * (time - end) / (1 - end);
}

export const littleHopDeparture: CatDeparture = {
  name: "Little hop",
  description: "Walks to the edge, makes one small hop onto the page, and lands on its paws.",
  gesture: (time, strength) => ({
    hop: strength * pulse(time, 0.73, 1.07),
    pitch: strength * (-8 * pulse(time, 0.72, 0.94) + 7 * pulse(time, 0.9, 1.1)),
    frontStep: Math.max(0, 1 - strength) * pulse(time, 0.73, 1.07),
  }),
};

export const catDepartures: CatDeparture[] = [
  {
    name: "Walk straight out",
    description: "Stands up, pads across the island, and walks over the painted edge.",
  },
  {
    name: "Stretch first",
    description: "Plants its front paws and stretches before taking the first step.",
    advance: (time) => Math.max(0, (time - 0.23) / 0.77),
    gesture: (time) => ({ stretch: pulse(time, -0.145, 0.28) }),
  },
  {
    name: "Test the paper",
    description: "Pauses at the edge and feels for the paper with one paw.",
    advance: (time) => pause(time, 0.66, 0.87, 0.87),
    gesture: (time) => ({
      reach: pulse(time, 0.64, 0.94),
      headTurn: -0.28 * pulse(time, 0.67, 0.93),
      pitch: 5 * pulse(time, 0.66, 0.94),
    }),
  },
  {
    name: "Step down",
    description: "Lowers its front paws over the rim first, then brings its back paws down.",
    advance: (time) => pause(time, 0.74, 0.84, 0.84),
    gesture: (time) => ({
      frontStep: pulse(time, 0.67, 1.04),
      pitch: 12 * pulse(time, 0.7, 1.03),
    }),
  },
  {
    name: "Tiptoe",
    description: "Takes quick, short steps with higher paw lifts as it crosses the edge.",
    gesture: (time) => ({ stride: 1 - 0.52 * pulse(time, 0.14, 1.18) }),
  },
  {
    name: "Look back",
    description: "Stops halfway across, looks back at the campfire, and carries on.",
    advance: (time) => pause(time, 0.31, 0.63, 0.43),
    gesture: (time) => ({ headTurn: -pulse(time, 0.28, 0.68) }),
  },
  littleHopDeparture,
  {
    name: "Right-edge exit",
    description: "Curves around the island and steps out through the side of the painting.",
    path: (progress) => ({ x: 0.222 * progress, y: 0.19 * progress + 0.075 * Math.sin(Math.PI * progress) }),
  },
  {
    name: "Slip and catch",
    description: "Slips a little at the rim, throws a paw forward, then catches itself.",
    advance: (time) => time - 0.085 * pulse(time, 0.58, 0.94),
    gesture: (time) => ({
      frontStep: 0.92 * pulse(time, 0.8, 1.06),
      pitch: -16 * pulse(time, 0.77, 0.91) + 13 * pulse(time, 0.89, 1.07),
      reach: 0.55 * pulse(time, 0.83, 1.02),
    }),
  },
  {
    name: "Shake it off",
    description: "Steps onto the paper, gives a quick shake from ears to tail, and keeps walking.",
    gesture: (time) => ({
      shake: 1.1 * Math.sin((time - 0.87) * 52) * pulse(time, 0.83, 1.16),
    }),
  },
];
