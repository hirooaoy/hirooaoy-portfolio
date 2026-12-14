const originalOrder = [0, 1, 2, 3, 4];
const firstTrade = [1, 0, 2, 3, 4];
const finalOrder = [1, 0, 4, 2, 3];

type Exchange = {
  order: readonly number[];
  duration: number;
  arcs: readonly number[];
  delays?: readonly number[];
  liftFirst?: boolean;
};

type PortraitMotion = {
  lift: number;
  turnLift: number;
  rhythm: number;
  sweepGroup?: boolean;
};

type IntroPlan = {
  name: string;
  description: string;
  portrait: PortraitMotion;
  exchanges: readonly Exchange[];
  straightDrop?: boolean;
  greeting?: boolean;
  pace?: number;
  letterGap?: number;
};

export const introVersions = {
  "soft-hop": {
    name: "Soft Hop",
    description: "Small, even hops. The h and i trade places before the r floats over both o’s.",
    portrait: { lift: 0.6, turnLift: 0.7, rhythm: 1 },
    exchanges: [
      { order: firstTrade, duration: 780, arcs: [0.72, -0.78, 0, 0, 0] },
      { order: finalOrder, duration: 960, arcs: [0, 0, 0, 0, -0.96], delays: [0, 0, 100, 100, 0] },
    ],
  },
  "skip-step": {
    name: "Skip Step",
    description: "Quick bumps within each arc, two unhurried trades, and a greeting that fades in as the letters settle.",
    portrait: { lift: 1.1, turnLift: 1.18, rhythm: 0.92, sweepGroup: true },
    straightDrop: true,
    greeting: true,
    pace: 1.43,
    letterGap: 0.34,
    exchanges: [
      { order: firstTrade, duration: 720, arcs: [0.52, -0.95, 0, 0, 0] },
      { order: finalOrder, duration: 900, arcs: [0, 0, 0, 0, -0.99], liftFirst: true },
    ],
  },
  "rolling-arc": {
    name: "Rolling Arc",
    description: "Broad, low hops with a slow return. The r drifts beneath the o’s before the h and i cross.",
    portrait: { lift: 0.37, turnLift: 0.51, rhythm: 1.07 },
    exchanges: [
      { order: [0, 1, 4, 2, 3], duration: 1040, arcs: [0, 0, -0.12, -0.12, 1.14], delays: [0, 0, 130, 80, 0] },
      { order: finalOrder, duration: 810, arcs: [0.75, -0.65, 0, 0, 0] },
    ],
  },
  "turnaround-bounce": {
    name: "Turnaround Bounce",
    description: "Light glides with one higher hop on the turn back. The h and r float along separate paths.",
    portrait: { lift: 0.38, turnLift: 1.05, rhythm: 1 },
    exchanges: [
      { order: finalOrder, duration: 1280, arcs: [0, -0.88, 0, 0, -1.48], delays: [100, 0, 310, 220, 130] },
    ],
  },
  tiptoe: {
    name: "Tiptoe",
    description: "A run of tiny hops. The i ducks under the h, then the o’s make room one at a time.",
    portrait: { lift: 0.46, turnLift: 0.5, rhythm: 0.87 },
    exchanges: [
      { order: firstTrade, duration: 850, arcs: [1.12, -0.16, 0, 0, 0], delays: [0, 185, 0, 0, 0] },
      { order: finalOrder, duration: 1050, arcs: [0, 0, 0, 0, -0.98], delays: [0, 0, 180, 0, 215] },
    ],
  },
} as const satisfies Record<string, IntroPlan>;

export type IntroVersion = keyof typeof introVersions;
export const defaultIntroVersion: IntroVersion = "skip-step";
export const introGreeting = "Hi, I'm ";
export const introName = "hiroo";
export const introNameTitle = "Hiroo";
export const introTitle = `${introGreeting}${introName}`;

export function introHeading(version: IntroVersion = defaultIntroVersion) {
  const plan: IntroPlan = introVersions[version];
  return plan.greeting ? introTitle : introName;
}

type Box = { x: number; y: number; width: number; height: number };
type Letter = Box & { text: string; id: string };
type Pose = { x: number; y: number; scale?: number; angle?: number };
type Frame = Keyframe & { time: number };
type Waypoint = Pose & { time: number; opacity?: number; stop?: boolean };

export type IntroSource = {
  letters: Letter[];
  remainderOpacity: number;
  fontSize: number;
  fontFamily: string;
  portrait: { size: number; opacity: number; initial: Pose; lifted: Pose };
};

// The portrait brushes past these groups on its Double Back route, ending at the opening I.
export const introBrushOrder = [
  ["with:0", "with:1", "with:2"],
  ["logic:2", "logic:3", "logic:4"],
  ["wonder:2", "wonder:3", "wonder:4"],
  ["wonder:0"],
  ["and:0", "and:1", "and:2"],
  ["logic:0"],
  ["design:4", "design:5"],
  ["design:0", "design:1", "design:2"],
  ["I:0"],
];
const turnBackAt = 3;

export const introSurvivors = [
  { id: "design:3", titleIndex: 1 },
  { id: "with:3", titleIndex: 0 },
  { id: "logic:1", titleIndex: 3 },
  { id: "wonder:1", titleIndex: 4 },
  { id: "wonder:5", titleIndex: 2 },
];

export function readLetters(element: Element, origin: DOMRect): Letter[] {
  const node = element.firstChild;
  if (!(node instanceof Text)) return [];
  const range = document.createRange();

  return Array.from(node.data, (text, index) => {
    range.setStart(node, index);
    range.setEnd(node, index + 1);
    const { x, y, width, height } = range.getBoundingClientRect();
    return { text, id: `${node.data}:${index}`, x: x - origin.x, y: y - origin.y, width, height };
  });
}

export function measureIntro(source: HTMLElement, surface: HTMLElement): IntroSource | undefined {
  const words = Array.from(source.querySelectorAll<HTMLElement>("[data-intro-word]"));
  const image = source.querySelector<HTMLImageElement>("[data-intro-portrait]");
  const remainder = source.querySelector("[data-intro-remainder]");
  if (!image || words.map((word) => word.textContent).join(" ") !== "I design with logic and wonder") return;

  const origin = surface.getBoundingClientRect();
  const letters = words.flatMap((word) => readLetters(word, origin));
  if (letters.length !== 25 || letters.some(({ width }) => width <= 0)) return;

  const { fontSize, fontFamily } = getComputedStyle(words[0]);
  const em = parseFloat(fontSize);
  const portraitStyle = getComputedStyle(image);
  const rect = image.getBoundingClientRect();
  const matrix = new DOMMatrixReadOnly(portraitStyle.transform === "none" ? undefined : portraitStyle.transform);
  const anchor = words[0].getBoundingClientRect();

  return {
    letters,
    remainderOpacity: remainder ? Number(getComputedStyle(remainder).opacity) : 1,
    fontSize: em,
    fontFamily,
    portrait: {
      size: parseFloat(portraitStyle.width),
      opacity: Number(portraitStyle.opacity),
      initial: {
        x: rect.x + rect.width / 2 - origin.x,
        y: rect.y + rect.height / 2 - origin.y,
        angle: Math.atan2(matrix.b, matrix.a) * 180 / Math.PI,
        scale: Math.hypot(matrix.a, matrix.b),
      },
      lifted: {
        x: anchor.x + anchor.width / 2 - origin.x - 0.7 * em,
        y: anchor.y + anchor.height / 2 - origin.y - 1.43 * em,
        angle: -9,
      },
    },
  };
}

const exchangeEase = "cubic-bezier(0.36, 0, 0.24, 1)";

function frame(time: number, { x, y, scale = 1, angle = 0 }: Pose, opacity = 1, easing = "ease-in-out"): Frame {
  return {
    time,
    transform: `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`,
    opacity,
    easing,
  };
}

function glide(waypoints: Waypoint[]): Frame[] {
  const points = waypoints.map(({ x, y, time, stop, scale = 1, angle = 0, opacity = 1 }) => ({ x, y, time, stop, scale, angle, opacity }));
  const channels = ["x", "y", "scale", "angle", "opacity"] as const;
  const tangents = points.map((point, index) => channels.map((channel) => {
    const before = points[index - 1];
    const after = points[index + 1];
    if (!before || !after || point.stop) return 0;

    const arrive = (point[channel] - before[channel]) / (point.time - before.time);
    const depart = (after[channel] - point[channel]) / (after.time - point.time);
    // Carry velocity through a point when travel continues, and ease at direction changes.
    return arrive * depart > 0 ? (2 * arrive * depart) / (arrive + depart) : 0;
  }));

  const first = points[0];
  const frames = [frame(first.time, first, first.opacity, "linear")];
  for (let index = 1; index < points.length; index++) {
    const start = points[index - 1];
    const end = points[index];
    const span = end.time - start.time;
    const samples = Math.ceil(span / 28);

    for (let sample = 1; sample < samples; sample++) {
      const t = sample / samples;
      const blend = t * t * (3 - 2 * t);
      const [x, y, scale, angle, opacity] = channels.map((channel, axis) => (
        start[channel] + (end[channel] - start[channel]) * blend
        + span * t * (1 - t) * ((1 - t) * tangents[index - 1][axis] - t * tangents[index][axis])
      ));
      frames.push(frame(start.time + span * t, { x, y, scale, angle }, opacity, "linear"));
    }
    frames.push(frame(end.time, end, end.opacity, "linear"));
  }
  return frames;
}

function play(element: Element, frames: Frame[], duration: number, pace: number) {
  const last = frames[frames.length - 1];
  const timeline = last.time < duration ? [...frames, { ...last, time: duration }] : frames;
  return element.animate(timeline.map(({ time, ...keyframe }) => ({ ...keyframe, offset: time / duration })), {
    duration: duration * pace,
    fill: "both",
  });
}

function brushLetters(source: IntroSource, bounds: DOMRect, paths: Map<string, Frame[]>, { portrait: motion, straightDrop }: IntroPlan) {
  const { fontSize: em, portrait } = source;
  const byId = new Map(source.letters.map((letter) => [letter.id, letter]));
  const radius = portrait.size / 2;
  const driftTime = 640;
  const brushStagger = motion.sweepGroup ? 30 : 40;
  const dropStart = motion.sweepGroup ? 80 : 180;
  const dropDistance = motion.sweepGroup ? 0.23 : 0.14;
  let previous = portrait.lifted;
  let previousDirection = 1;
  let time = 190;
  let cleared = time;
  const route: Waypoint[] = [
    { ...portrait.initial, time: 0, opacity: portrait.opacity },
    { ...portrait.lifted, time, stop: motion.sweepGroup },
  ];

  function over(letter: Letter): Pose {
    return {
      x: Math.max(radius, Math.min(bounds.width - radius, letter.x + letter.width / 2)),
      y: letter.y + letter.height * 0.38 - radius,
    };
  }

  for (const [step, groupIds] of introBrushOrder.entries()) {
    const group = groupIds.map((id) => byId.get(id)!);
    const first = group[0];
    const last = group[group.length - 1];
    const direction = (first.x + last.x + last.width) / 2 >= previous.x ? 1 : -1;
    const brushed = direction === 1 ? group : group.slice().reverse();
    const { x, y } = over(brushed[0]);
    const distance = Math.hypot(x - previous.x, y - previous.y);
    const turn = direction !== previousDirection;
    const hopHeight = step === turnBackAt ? motion.turnLift : motion.lift;
    const lift = em * hopHeight * Math.min(1, 0.58 + distance / (em * 3));
    const travelTime = Math.min(442, 230 + distance * 1.04) * motion.rhythm + (motion.sweepGroup && step === 0 ? 45 : 0);
    const contactTime = time + travelTime;

    const progress = motion.sweepGroup ? 0.55 : turn ? 0.42 : 0.48;
    const approachLift = motion.sweepGroup
      ? em * hopHeight * (step === 0 ? 1.44 : 0.82) * Math.min(1, distance / (em * 2.4))
      : lift;
    route.push({
      time: time + travelTime * progress,
      x: previous.x + (x - previous.x) * progress,
      y: previous.y + (y - previous.y) * progress - approachLift,
      angle: direction * 9,
      scale: 1.025,
    });

    previous = { x, y, angle: direction * 5 };
    previousDirection = direction;
    route.push({ ...previous, time: contactTime });
    time = contactTime;

    for (const [index, letter] of brushed.entries()) {
      const start = contactTime + index * brushStagger;
      if (motion.sweepGroup && index > 0) {
        previous = { ...over(letter), angle: direction * 5 };
        route.push({ ...previous, time: start });
        time = start;
      }

      const drift = straightDrop ? 0 : direction;
      const tilt = drift * (index % 2 ? 8 : 12);
      paths.get(letter.id)!.push(
        ...glide([
          { ...letter, time: start },
          { x: letter.x + drift * em * 0.08, y: letter.y + em * dropDistance, angle: tilt * 0.42, time: start + dropStart, opacity: 0.91 },
          { x: letter.x + drift * em * 0.23, y: letter.y + em * 0.68, angle: tilt, time: start + driftTime, opacity: 0 },
        ]),
      );
      cleared = Math.max(cleared, start + driftTime);
    }
  }

  route.push({
    time: cleared + 160,
    x: Math.max(radius, previous.x - em * 0.83),
    y: previous.y - em * 0.78,
    angle: -9,
    scale: 0.95,
    opacity: 0,
  });
  return { track: glide(route), cleared };
}

export function playIntro(scene: HTMLElement, title: HTMLElement, portrait: HTMLElement, source: IntroSource, version: IntroVersion) {
  const { letters, fontSize: em } = source;
  const bounds = scene.getBoundingClientRect();
  const target = readLetters(title, bounds);
  const elements = Array.from(scene.querySelectorAll<HTMLElement>("[data-intro-glyph]"));
  const byId = new Map(letters.map((letter) => [letter.id, letter]));
  const kept = introSurvivors.map(({ id }) => byId.get(id)!);
  const paths = new Map(letters.map((letter) => [letter.id, [frame(0, letter)]]));
  const plan: IntroPlan = introVersions[version];
  const { track, cleared } = brushLetters(source, bounds, paths, plan);
  const pace = plan.pace ?? 1;
  const gap = em * (plan.letterGap ?? 0.64);
  const rowWidth = kept.reduce((width, letter) => width + letter.width, gap * (kept.length - 1));
  const nameOffset = plan.greeting ? introGreeting.length : 0;
  const titlePositions = introSurvivors.map(({ titleIndex }) => target[nameOffset + titleIndex]);
  const rowY = target[0].y;

  function lineup(order: readonly number[]) {
    let x = (bounds.width - rowWidth) / 2;
    const positions: Pose[] = [];
    for (const index of order) {
      positions[index] = { x, y: rowY };
      x += kept[index].width + gap;
    }
    return positions;
  }

  const gatherStart = cleared + 380;
  const gatherEnd = gatherStart + 690;
  let positions = lineup(originalOrder);
  for (const [index, letter] of kept.entries()) {
    paths.get(letter.id)!.push(frame(gatherStart, letter, 1, exchangeEase), frame(gatherEnd, positions[index]));
  }

  let nextStart = gatherEnd + 540;
  const exchanges: readonly Exchange[] = plan.exchanges;
  for (const { order, duration, arcs, delays, liftFirst } of exchanges) {
    const nextPositions = lineup(order);
    let latest = nextStart;

    for (const [index, letter] of kept.entries()) {
      const previous = positions[index];
      const next = nextPositions[index];
      if (previous.x === next.x) continue;

      const start = nextStart + (delays?.[index] ?? 0);
      const end = start + duration;
      const path = paths.get(letter.id)!;
      const arc = em * arcs[index];
      const points = liftFirst && arc ? [[0.24, 0.07, 0.72], [0.5, 0.5, 1], [0.76, 0.93, 0.72]] : [[0.5, 0.5, 1]];
      const flight = points.map(([progress, travel, height]) => ({
        x: previous.x + (next.x - previous.x) * travel,
        y: rowY + arc * height,
        time: start + duration * progress,
      }));
      path.push(...glide([{ ...previous, time: start }, ...flight, { ...next, time: end }]));
      latest = Math.max(latest, end);
    }

    positions = nextPositions;
    nextStart = latest + 260;
  }

  const tightenStart = nextStart + 130;
  const settledAt = tightenStart + (plan.greeting ? 660 : 600);
  const duration = settledAt + (plan.greeting ? 540 : 330);
  for (const [index, letter] of kept.entries()) {
    const finalPosition = titlePositions[index];
    const path = paths.get(letter.id)!;
    path.push(
      frame(tightenStart, positions[index], 1, exchangeEase),
      frame(settledAt, finalPosition, 1, "step-end"),
      frame(duration, finalPosition, 0),
    );
  }

  const animations = elements.map((element, index) => play(element, paths.get(letters[index].id)!, duration, pace));
  const fadeStart = settledAt - 90;
  const fadeEnd = settledAt + 330;
  const prefix = scene.querySelector("[data-intro-prefix]");

  if (prefix) {
    const position = target[0];
    animations.push(play(prefix, [
      frame(0, position, 0),
      frame(fadeStart, position, 0, "ease-out"),
      frame(fadeEnd, position, 1, "step-end"),
      frame(duration, position, 0),
    ], duration, pace));
  }

  const back = scene.querySelector("[data-intro-back]");
  if (back) {
    animations.push(back.animate([
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: fadeStart / duration, easing: "ease-out" },
      { opacity: 1, offset: fadeEnd / duration },
      { opacity: 1, offset: 1 },
    ], { duration: duration * pace, fill: "both" }));
  }

  const portraitMotion = play(portrait, track, duration, pace);
  const reveal = title.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration * pace, fill: "both", easing: "step-end" });
  return { animations: [...animations, portraitMotion, reveal], finished: reveal.finished };
}
