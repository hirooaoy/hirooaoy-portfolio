import { introGreeting, readLetters } from "../../../../components/portfolio-intro-motion";
import { createIntroTimeline, pose, release, step, type Beat, type Point } from "../../../../components/portfolio-intro-timeline";
import { twoLanesEnd, twoLanesPositions } from "../../../../components/portfolio-intro-two-lanes";

export const reorderIdeas = {
  underpass: { name: "Underpass", description: "The r passes beneath both o’s. Then the h and i trade places.", end: 2050 },
  "make-room": { name: "Make Room", description: "The h and i swap first. Both o’s slide over together, and the r lowers into the gap.", end: 2500 },
  "two-lanes": { name: "Two Lanes", description: "The h and r lift at the same time while the i and both o’s slide underneath.", end: twoLanesEnd },
  turntable: { name: "Turntable", description: "The five letters turn partway around an oval, then peel off into their spots.", end: 2650 },
  "one-at-a-time": { name: "One at a Time", description: "The h leads, the i slips past, and the two o’s make room in turn.", end: 2800 },
} as const;

export type ReorderIdea = keyof typeof reorderIdeas;
export const startingLetters = ["i", "h", "first-o", "second-o", "r"] as const;
const finalOrder = ["h", "i", "r", "first-o", "second-o"] as const;
const hFirst = ["h", "i", "first-o", "second-o", "r"] as const;
const rFirst = ["i", "h", "r", "first-o", "second-o"] as const;

type Letter = (typeof startingLetters)[number];
type Waypoint = { at: number; across: number; lift: number };

export function playReorder(stage: HTMLElement, title: HTMLElement, idea: ReorderIdea) {
  const bounds = stage.getBoundingClientRect();
  const elements = new Map(Array.from(stage.querySelectorAll<HTMLElement>("[data-reorder-letter]"), (element) => [element.dataset.reorderLetter as Letter, element]));
  const source = new Map(startingLetters.map((letter) => [letter, readLetters(elements.get(letter)!, bounds)[0]]));
  const target = readLetters(title, bounds);
  const em = parseFloat(getComputedStyle(title).fontSize);
  const baseline = source.get("i")!.y;
  const prefix = stage.querySelector("[data-reorder-prefix]")!;
  const back = stage.querySelector("[data-intro-back]")!;
  const tightenAt = reorderIdeas[idea].end + 530;
  const settledAt = tightenAt + 760;
  const duration = settledAt + 560;
  const { animations, track, fade, handoff } = createIntroTimeline(duration);
  const positions = new Map<Letter, Point>(source);

  function layout(order: readonly Letter[]) {
    let x = source.get("i")!.x;
    const gap = source.get("h")!.x - x - source.get("i")!.width;
    return new Map(order.map((letter) => {
      const point = { x, y: baseline };
      x += source.get(letter)!.width + gap;
      return [letter, point] as const;
    }));
  }

  const swapped = layout(hFirst);
  const rAhead = layout(rFirst);
  const sorted = layout(finalOrder);

  function relative(letter: Letter, time: number, absolute: Point, options?: Parameters<typeof pose>[2]) {
    const rest = source.get(letter)!;
    return pose(time, { x: absolute.x - rest.x, y: absolute.y - rest.y }, options);
  }

  const paths = new Map<Letter, Beat[]>(startingLetters.map((letter) => [letter, [relative(letter, 0, source.get(letter)!)]]));

  function move(letter: Letter, start: number, end: number, to: Point, ...waypoints: Waypoint[]) {
    const from = positions.get(letter)!;
    const path = paths.get(letter)!;
    if (path[path.length - 1].at < start) path.push(relative(letter, start, from));
    for (const { at, across, lift } of waypoints) {
      path.push(relative(letter, start + (end - start) * at, {
        x: from.x + (to.x - from.x) * across,
        y: from.y + (to.y - from.y) * across - em * lift,
      }));
    }
    path.push(relative(letter, end, to));
    positions.set(letter, to);
  }

  function cross(first: Letter, second: Letter, start: number, end: number, to: ReadonlyMap<Letter, Point>) {
    move(first, start, end, to.get(first)!, { at: 0.5, across: 0.5, lift: 0.94 });
    move(second, start, end, to.get(second)!, { at: 0.5, across: 0.5, lift: -0.51 });
  }

  const plays = {
    underpass() {
      move("r", 300, 1260, rAhead.get("r")!,
        { at: 0.23, across: 0.08, lift: -0.82 }, { at: 0.52, across: 0.51, lift: -1.2 }, { at: 0.78, across: 0.94, lift: -0.77 });
      move("first-o", 385, 1170, rAhead.get("first-o")!);
      move("second-o", 385, 1170, rAhead.get("second-o")!);
      cross("h", "i", 1340, 2050, sorted);
    },
    "make-room"() {
      cross("h", "i", 280, 1010, swapped);
      move("r", 1100, 1590, { x: swapped.get("r")!.x, y: baseline - em * 1.68 });
      move("first-o", 1540, 2070, sorted.get("first-o")!);
      move("second-o", 1540, 2070, sorted.get("second-o")!);
      move("r", 1590, 2150, { x: sorted.get("r")!.x, y: baseline - em * 1.68 });
      move("r", 2180, 2500, sorted.get("r")!);
    },
    "two-lanes"() {
      startingLetters.forEach((letter) => {
        const lane = twoLanesPositions(source.get(letter)!, sorted.get(letter)!, em, letter === "h" || letter === "r");
        paths.get(letter)!.push(...lane.map(({ at, x, y }) => relative(letter, at, { x, y })));
      });
    },
    turntable() {
      startingLetters.forEach((letter, index) => {
        const rest = source.get(letter)!;
        const rotate = (angle: number) => ({ x: bounds.width / 2 + Math.cos(angle) * em * 2.85 - rest.width / 2, y: baseline + Math.sin(angle) * em * 1.68 });
        const startAngle = Math.PI * (1.06 + index * 0.21);
        move(letter, 270, 880, rotate(startAngle));
        const path = paths.get(letter)!;
        for (let sample = 1; sample <= 16; sample++) {
          const amount = sample / 16;
          path.push(relative(letter, 880 + amount * 905, rotate(startAngle + amount * Math.PI * 0.82), { easing: "linear" }));
        }
        positions.set(letter, rotate(startAngle + Math.PI * 0.82));
        move(letter, 1790 + index * 60, 2430 + index * 55, sorted.get(letter)!, { at: 0.52, across: 0.53, lift: index % 2 ? 0.38 : -0.34 });
      });
    },
    "one-at-a-time"() {
      move("h", 275, 900, { x: swapped.get("h")!.x, y: baseline - em * 1.03 }, { at: 0.49, across: 0.31, lift: 0.7 });
      move("i", 855, 1350, sorted.get("i")!, { at: 0.49, across: 0.41, lift: -0.58 });
      move("h", 1170, 1510, sorted.get("h")!);
      move("r", 1300, 2110, { x: sorted.get("r")!.x, y: baseline - em * 1.26 }, { at: 0.4, across: 0.14, lift: 0.86 });
      move("second-o", 1980, 2360, sorted.get("second-o")!);
      move("first-o", 2190, 2580, sorted.get("first-o")!);
      move("r", 2380, 2800, sorted.get("r")!);
    },
  } satisfies Record<ReorderIdea, () => void>;

  plays[idea]();
  finalOrder.forEach((letter, index) => {
    const dock = target[introGreeting.length + index];
    track(elements.get(letter)!, ...paths.get(letter)!,
      relative(letter, tightenAt, sorted.get(letter)!, { easing: release }),
      relative(letter, settledAt, dock, { easing: step }),
      relative(letter, duration, dock, { opacity: 0 }),
    );
  });

  track(prefix,
    pose(0, target[0], { opacity: 0 }), pose(settledAt - 90, target[0], { opacity: 0, easing: release }),
    pose(settledAt + 290, target[0], { easing: step }), pose(duration, target[0], { opacity: 0 }),
  );
  fade(back, settledAt - 90, settledAt + 290);
  const finished = handoff(title).finished;
  return { animations, finished };
}
