import { glyphSpring, nameInitial, outlinePath } from "./portfolio-glyphs";
import { inlineBioFadeEase, inlineBioHandoffHold, type InlineBioTiming } from "./portfolio-inline-bio-timings";
import type { IntroCut } from "./portfolio-intro-cuts";
import { introBrushOrder, introGreeting, introSurvivors, readLetters, type IntroSource } from "./portfolio-intro-motion";
import { nameEndings, playNameEnding, type NameEnding } from "./portfolio-intro-name-endings";
import { createIntroTimeline, pose, release, step, type Beat, type Point } from "./portfolio-intro-timeline";
import { twoLanesEnd, twoLanesPositions, twoLanesStart } from "./portfolio-intro-two-lanes";

export const letterPlayVersions = {
  squish: { name: "Squish", description: "A quick landing flattens each extra letter against its baseline." },
  "push-down": { name: "Push Down", description: "The portrait pushes the letters straight down until they disappear beneath the line." },
  "fold-under": { name: "Fold Under", description: "The letters hinge backward from their feet and fold flat." },
  "press-and-sink": { name: "Press and Sink", description: "The letters compress halfway, then slip below the line." },
} as const;

export const downwardVersions = {
  "soft-drop": { name: "Soft Drop", description: "The letters slide straight down through a wide, soft fade." },
  "press-and-fade": { name: "Press and Fade", description: "A quick squeeze softens each letter before it sinks." },
  "under-the-line": { name: "Under the Line", description: "The bottoms disappear first as the letters pass beneath a narrow fade." },
  "ripple-down": { name: "Ripple Down", description: "The middle letters sink first, then the fade ripples outward." },
  "stretch-down": { name: "Stretch Down", description: "The letters stretch slightly downward before slipping out of sight." },
} as const;

export const defaultDownwardVersion = "under-the-line";

export type LetterPlayVersion = keyof typeof letterPlayVersions | keyof typeof downwardVersions;

export function isLetterPlay(choice?: string): choice is LetterPlayVersion {
  return choice !== undefined && (Object.prototype.hasOwnProperty.call(letterPlayVersions, choice) || Object.prototype.hasOwnProperty.call(downwardVersions, choice));
}

type Glyph = IntroSource["letters"][number] & { element: HTMLElement };
type Leg = { from: Point; to: Point; start: number; end: number; lift: number; apex?: { y: number; at: number } };
type Press = {
  at: number;
  width?: number;
  height?: number;
  down?: number;
  fold?: number;
  opacity?: number;
};

type PressRecipe = {
  contactDepth: number;
  turn: number;
  ripple?: number;
  clip?: boolean;
  fadeFloor?: { inset: number; feather: number };
  letters: Press[];
};

const presses = {
  squish: {
    contactDepth: 0.17, turn: 4, clip: false,
    letters: [
      { at: 62, width: 1.04, height: 0.2392 },
      { at: 115, width: 1.04, height: 0.1092 },
      { at: 181, width: 1.04, height: 0.1092 },
      { at: 405, width: 1.04, height: 0.1092, opacity: 0 },
    ],
  },
  "push-down": {
    contactDepth: 0.30, turn: 5, clip: true,
    letters: [{ at: 92, down: 0.25 }, { at: 216, down: 0.69 }, { at: 348, down: 1, opacity: 0 }],
  },
  "fold-under": {
    contactDepth: 0.16, turn: 12, clip: false,
    letters: [{ at: 76, fold: 32 }, { at: 167, fold: 73 }, { at: 255, fold: 89, opacity: 0.72 }, { at: 398, fold: 89, opacity: 0 }],
  },
  "press-and-sink": {
    contactDepth: 0.23, turn: 7, clip: true,
    letters: [
      { at: 78, width: 1.08, height: 0.58 },
      { at: 160, width: 1.08, height: 0.52, down: 0.07 },
      { at: 284, width: 1.02, height: 0.48, down: 0.37 },
      { at: 433, height: 0.46, down: 0.99, opacity: 0 },
    ],
  },
  "soft-drop": {
    contactDepth: 0.26, turn: 4, fadeFloor: { inset: 0, feather: 0.50 },
    letters: [{ at: 82, down: 0.22 }, { at: 235, down: 0.65, opacity: 0.83 }, { at: 475, down: 1.38, opacity: 0 }],
  },
  "press-and-fade": {
    contactDepth: 0.24, turn: 6, fadeFloor: { inset: 0.03, feather: 0.35 },
    letters: [
      { at: 77, height: 0.62, down: 0.03 }, { at: 164, height: 0.56, down: 0.21 },
      { at: 310, height: 0.55, down: 0.56, opacity: 0.73 }, { at: 493, height: 0.55, down: 1.19, opacity: 0 },
    ],
  },
  "under-the-line": {
    contactDepth: 0.32, turn: 3, fadeFloor: { inset: 0.01, feather: 0.22 },
    letters: [{ at: 100, down: 0.24 }, { at: 279, down: 0.81 }, { at: 470, down: 1.26, opacity: 0 }],
  },
  "ripple-down": {
    contactDepth: 0.21, turn: 4, ripple: 65, fadeFloor: { inset: 0.02, feather: 0.41 },
    letters: [{ at: 76, down: 0.18 }, { at: 239, down: 0.61, opacity: 0.89 }, { at: 500, down: 1.4, opacity: 0 }],
  },
  "stretch-down": {
    contactDepth: 0.27, turn: 5, fadeFloor: { inset: 0.03, feather: 0.36 },
    letters: [
      { at: 89, width: 0.96, height: 1.14, down: 0.22 }, { at: 225, width: 0.94, height: 1.25, down: 0.62 },
      { at: 477, width: 0.94, height: 1.10, down: 1.40, opacity: 0 },
    ],
  },
} satisfies Record<LetterPlayVersion, PressRecipe>;

function arc({ from, to, start, end, lift, apex }: Leg, lean = 0): Beat[] {
  return Array.from({ length: 12 }, (_, index) => {
    const amount = (index + 1) / 12;
    const progress = amount * amount * (3 - 2 * amount);
    const y = !apex
      ? from.y + (to.y - from.y) * progress - lift * Math.sin(Math.PI * progress)
      : amount <= apex.at
        ? apex.y + (from.y - apex.y) * (1 - amount / apex.at) ** 2
        : apex.y + (to.y - apex.y) * ((amount - apex.at) / (1 - apex.at)) ** 1.65;

    return pose(start + (end - start) * amount, {
      x: from.x + (to.x - from.x) * progress,
      y,
    }, { easing: "linear", angle: lean * Math.sin(Math.PI * amount) });
  });
}

function exitArc(from: Point, start: number, duration: number, em: number, distance: number, landingAngle: number) {
  return Array.from({ length: 48 }, (_, index) => {
    const progress = (index + 1) / 48;
    const remaining = 1 - progress;
    // Lift off the contact with a little leftward travel, then curve over into the fade.
    const takeoff = 3 * remaining ** 2 * progress;
    const turn = 3 * remaining * progress ** 2;
    const arrival = progress ** 3;
    const point = {
      x: from.x - distance * (0.09 * takeoff + 0.73 * turn + arrival),
      y: from.y - em * (1.88 * takeoff + 2.74 * turn + 1.82 * arrival),
    };
    const fade = Math.max(0, (progress - 0.34) / 0.66);
    const opacity = 1 - fade ** 2 * (3 - 2 * fade);

    return pose(start + duration * progress, point, {
      opacity,
      angle: landingAngle + (-10 - landingAngle) * progress,
      scale: 1.045 - 0.125 * progress,
      squash: 1 - 0.16 * remaining ** 9,
      easing: "linear",
    });
  });
}

function pressFrames(glyph: Glyph, start: number, recipe: PressRecipe, pace: number): Beat[] {
  const box = glyph.element.offsetHeight;
  const baseline = box * 0.83;

  function pressing({ at, width = 1, height = 1, down = 0, fold = 0, opacity = 1 }: Press): Beat {
    const drop = down * box;
    const y = glyph.y + drop;
    const beat: Beat = {
      at: start + at * pace,
      opacity,
      easing: at === 0 ? "ease-in" : release,
      transformOrigin: `0px ${baseline}px`,
      transform: `translate(${glyph.x}px, ${y}px) perspective(150px) rotateX(${fold}deg) scale(${width}, ${height})`,
    };

    if (recipe.fadeFloor) {
      // Counter the drop and scale so the gradient stays under the original line.
      const feather = box * recipe.fadeFloor.feather;
      const end = baseline + (box * (1 + recipe.fadeFloor.inset) + feather - baseline - drop) / height;
      const size = feather * 10 / height;
      beat.maskImage = "linear-gradient(to bottom, #000 90%, transparent)";
      beat.maskRepeat = "no-repeat";
      beat.maskSize = `100% ${size}px`;
      beat.maskPosition = `0px ${end - size}px`;
    } else if (recipe.clip) {
      const bottom = Math.max(0, Math.min(box, box - baseline - (box - baseline - drop) / height));
      beat.clipPath = `inset(0 0 ${bottom}px 0)`;
    }

    return beat;
  }

  const before = pressing({ at: 0 });
  return [{ ...before, at: 0 }, before, ...recipe.letters.map(pressing)];
}

function changeInitial(start: number, end: number) {
  const response = 11;
  const spring = (time: number) => glyphSpring(0, 0, 1, time / 1000, response).position;
  const travel = spring(end - start);
  const progress = (time: number) => Math.min(1, spring(Math.max(0, time - start)) / travel);

  function spacing(from: Point, to: Point) {
    return Array.from({ length: 32 }, (_, index) => {
      const at = start + (end - start) * (index + 1) / 32;
      const amount = progress(at);
      return pose(at, { x: from.x + (to.x - from.x) * amount, y: from.y + (to.y - from.y) * amount }, {
        easing: index === 31 ? step : "linear",
      });
    });
  }

  function draw(path: SVGPathElement, motion: Animation) {
    let frame: number;
    let previous = 0;

    function tick() {
      if (motion.playState === "idle") return;
      const amount = progress(Number(motion.currentTime));
      if (amount !== previous) {
        path.setAttribute("d", outlinePath(nameInitial, amount));
        previous = amount;
      }
      if (motion.playState !== "finished") frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    motion.addEventListener("cancel", () => cancelAnimationFrame(frame), { once: true });
  }

  return { spacing, draw };
}

const underTheLineLandings = [...introBrushOrder.slice(0, -2), ["I:0", "design:0", "design:1", "design:2"]];
const oneWonderLanding = [...underTheLineLandings.slice(0, 2), ["wonder:0", ...introBrushOrder[2]], ...underTheLineLandings.slice(4)];

export function playLetterPlay(scene: HTMLElement, title: HTMLElement, portrait: HTMLElement, source: IntroSource, version: LetterPlayVersion, cuts: readonly IntroCut[] = [], ending?: NameEnding, inlineBioTiming?: InlineBioTiming, artwork?: HTMLElement | null) {
  const underTheLine = version === "under-the-line";
  const downwardLandings = cuts.includes("one-wonder-landing") ? oneWonderLanding : underTheLineLandings;
  const landings = underTheLine ? downwardLandings : introBrushOrder;
  const trimPauses = underTheLine && cuts.includes("trim-the-pauses");
  const onePass = underTheLine && cuts.includes("one-pass-reorder");
  const pace = underTheLine ? 0.93 : 1;
  const liftOffAt = 220 * pace;
  const firstLanding = (underTheLine ? 730 : 800) * pace;
  const landingInterval = (underTheLine ? 450 : 515) * pace;
  const lastLanding = firstLanding + (landings.length - 1) * landingInterval;
  const exitDuration = underTheLine ? 880 : 580;
  const gatherDelay = cuts.includes("overlapping-exit") ? 500 : exitDuration + (trimPauses ? 80 : 250);
  const gatherAt = lastLanding + (underTheLine ? gatherDelay : 575) + (inlineBioTiming?.preGlideHold ?? 0);
  const gatheredAt = gatherAt + 590 * pace;
  const exchangeAt = onePass ? gatherAt - twoLanesStart * pace : gatheredAt;
  const finishAt = underTheLine ? exchangeAt + twoLanesEnd * pace + (trimPauses ? 145 : 360) : gatherAt + 3340;
  const settledAt = finishAt + (underTheLine ? 630 : 780);
  const postMorphHold = trimPauses ? 110 : 280;
  const handoffHold = inlineBioTiming?.handoffHold ?? inlineBioHandoffHold;
  const duration = ending
    ? gatherAt + (inlineBioTiming ? inlineBioTiming.glide + handoffHold : nameEndings[ending].duration)
    : settledAt + (underTheLine ? postMorphHold : 560);
  const bounds = scene.getBoundingClientRect();
  const { fontSize: em, portrait: photo } = source;
  const final = readLetters(title, bounds);
  const lowerTitle = scene.querySelector("[data-intro-lowercase]");
  const lowercase = lowerTitle ? readLetters(lowerTitle, bounds) : undefined;
  const y = final[0].y;
  const nameOffset = underTheLine ? 0 : introGreeting.length;
  const back = scene.querySelector("[data-intro-back]")!;
  const elements = Array.from(scene.querySelectorAll<HTMLElement>("[data-intro-glyph]"));
  const glyphs = new Map(source.letters.map((letter, index) => [letter.id, { ...letter, element: elements[index] }]));
  const kept = introSurvivors.map(({ id, titleIndex }) => ({ glyph: glyphs.get(id)!, titleIndex }));
  const inNameOrder = kept.slice().sort((a, b) => a.titleIndex - b.titleIndex);
  const recipe: PressRecipe = presses[version];
  const actor = [
    pose(0, photo.initial, { ...photo.initial, opacity: photo.opacity }),
    pose(liftOffAt, photo.lifted, { angle: -8 }),
  ];
  const timeline = createIntroTimeline(duration);
  const { animations, track, fade, handoff } = timeline;
  let previous = photo.lifted;
  let at = liftOffAt;
  let landingAngle = -8;

  landings.forEach((ids, index) => {
    const group = ids.map((id) => glyphs.get(id)!);
    const first = group[0];
    const last = group[group.length - 1];
    const contact = {
      x: (first.x + last.x + last.width) / 2,
      y: first.y + first.height * 0.42 - photo.size * 0.5 + em * recipe.contactDepth,
    };
    const direction = previous.x < contact.x ? 1 : -1;
    const hit = firstLanding + index * landingInterval;
    const distance = Math.hypot(contact.x - previous.x, contact.y - previous.y);
    const multiple = group.length > 1;
    const lift = em * (multiple ? 1.72 : 1.02) + Math.min(em * 0.38, distance * 0.058);
    const apex = { y: Math.min(previous.y, contact.y) - lift, at: (multiple ? 7 : 5) / 12 };

    actor.push(...arc({ from: previous, to: contact, start: at, end: hit, lift, apex }, direction * 13));
    landingAngle = direction * recipe.turn;
    actor[actor.length - 1] = pose(hit, contact, { scale: 1.045, squash: multiple ? 0.84 : 0.91, angle: landingAngle, easing: "linear" });
    previous = contact;
    at = hit;

    const leftCenter = Math.floor((group.length - 1) / 2);
    const rightCenter = Math.ceil((group.length - 1) / 2);
    group.forEach((glyph, offset) => {
      const stepsFromCenter = Math.max(0, leftCenter - offset, offset - rightCenter);
      track(glyph.element, ...pressFrames(glyph, hit + stepsFromCenter * (recipe.ripple ?? 0), recipe, pace));
    });
  });

  if (underTheLine) {
    const travel = Math.min(em * 3.10, Math.max(0, previous.x - photo.size / 2 - 4));
    actor.push(...exitArc(previous, at, exitDuration, em, travel, landingAngle));
  } else {
    actor.push(
      pose(at + 130, { x: previous.x, y: previous.y - em * 0.72 }, { opacity: 0.94, angle: -4, easing: release }),
      pose(at + exitDuration, { x: previous.x - em * 1.28, y: previous.y - em * 1.58 }, { opacity: 0, scale: 0.92, angle: -10 }),
    );
  }
  track(portrait, ...actor);

  if (artwork) {
    const fadeAt = Math.max(at + exitDuration, gatherAt);
    track(artwork,
      { at: 0, opacity: Number(getComputedStyle(artwork).opacity), easing: "ease-out" },
      { at: 280, opacity: 1 },
      { at: fadeAt, opacity: 1, easing: "ease-in-out" },
      { at: Math.min(fadeAt + 900, duration), opacity: 0 },
    );
  }

  if (ending) {
    const finished = playNameEnding(ending, {
      scene, title, back, glyphs: inNameOrder.map(({ glyph }) => glyph), start: gatherAt, duration, em, timeline, inlineBioTiming,
      drawInitial: (path, motion, from, to) => changeInitial(from, to).draw(path, motion),
    });
    const inlineLanding = scene.querySelector<HTMLElement>("[data-inline-landing]");
    if (inlineBioTiming?.revealAfterGlide !== undefined && inlineLanding) {
      const delay = gatherAt + inlineBioTiming.glide + inlineBioTiming.revealAfterGlide;
      const reveals = Array.from(inlineLanding.querySelectorAll(':is([data-inline-part="punctuation"], [data-inline-part="body"], [data-inline-part="work-history"], [data-work-carousel])'),
        (element) => element.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay,
          duration: inlineBioTiming.bodyFade,
          easing: inlineBioTiming.fadeEase ?? inlineBioFadeEase,
          fill: "both",
        }));
      animations.push(...reveals);
      return { animations, finished, reveal: reveals[0] };
    }

    return { animations, finished };
  }

  function slots(order: typeof kept) {
    const gap = em * 0.34;
    const total = order.reduce((sum, { glyph }) => sum + glyph.width, gap * (order.length - 1));
    let x = (bounds.width - total) / 2;
    return order.map(({ glyph }) => {
      const slot = { x, y };
      x += glyph.width + gap;
      return slot;
    });
  }

  const beforeSwap = slots(kept);
  const hFirst = [kept[1], kept[0], ...kept.slice(2)];
  const afterSwap = slots(hFirst);
  const ordered = lowercase ?? slots(inNameOrder);
  const capital = scene.querySelector("[data-intro-capital]");
  const initialPath = capital?.querySelector("path");
  const caseChange = lowercase && initialPath ? changeInitial(finishAt, settledAt) : undefined;

  kept.forEach((item, index) => {
    const { glyph, titleIndex } = item;
    const from = onePass ? glyph : beforeSwap[index];
    const middle = afterSwap[hFirst.indexOf(item)];
    const to = ordered[titleIndex];
    const dock = final[nameOffset + titleIndex];
    const firstTrade = { from, to: middle, start: gatherAt + 940, end: gatherAt + 1720, lift: index === 0 ? -em * 0.49 : index === 1 ? em * 0.83 : 0 };
    const secondTrade = { from: middle, to, start: gatherAt + 2010, end: gatherAt + 2880, lift: glyph.text === "r" ? em * 1.18 : 0 };
    const exchange = underTheLine
      ? twoLanesPositions(from, to, em, glyph.text === "h" || glyph.text === "r").map(({ at, x, y }) => pose(exchangeAt + at * pace, { x, y }))
      : [pose(firstTrade.start, from), ...arc(firstTrade), pose(secondTrade.start, middle), ...arc(secondTrade)];
    const gather = onePass ? [] : [pose(gatherAt, glyph), pose(gatheredAt, from)];
    const opening = [pose(0, glyph), ...gather, ...exchange];

    if (caseChange && titleIndex === 0) {
      opening[opening.length - 1].easing = step;
      track(glyph.element, ...opening, pose(finishAt, to, { opacity: 0 }));
      return;
    }

    track(glyph.element,
      ...opening,
      pose(finishAt, to, { easing: caseChange ? "linear" : release }),
      ...(caseChange ? caseChange.spacing(to, dock) : [pose(settledAt, dock, { easing: step })]),
      pose(duration, dock, { opacity: 0 }),
    );
  });

  if (caseChange && lowercase && capital && initialPath) {
    const from = lowercase[0];
    const to = final[0];
    const morph = track(capital,
      pose(0, from, { opacity: 0, easing: step }), pose(finishAt, from, { easing: "linear" }),
      ...caseChange.spacing(from, to), pose(duration, to, { opacity: 0 }),
    );
    caseChange.draw(initialPath, morph);
  }

  const prefix = scene.querySelector("[data-intro-prefix]");
  const fadeStart = underTheLine ? finishAt : settledAt - 90;
  const fadeEnd = underTheLine ? settledAt : settledAt + 290;
  if (prefix) {
    track(prefix,
      pose(0, final[0], { opacity: 0 }), pose(fadeStart, final[0], { opacity: 0, easing: release }),
      pose(fadeEnd, final[0], { easing: step }), pose(duration, final[0], { opacity: 0 }),
    );
  }
  fade(back, fadeStart, fadeEnd, underTheLine ? "ease-in-out" : release);
  const finished = handoff(title).finished;
  return { animations, finished };
}
