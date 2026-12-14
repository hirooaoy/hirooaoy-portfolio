import { homeInlineBioTiming, type InlineBioTiming } from "./portfolio-inline-bio-timings";
import { introName, introNameTitle, readLetters } from "./portfolio-intro-motion";
import { pose, step, type Beat, type createIntroTimeline, type Point } from "./portfolio-intro-timeline";

export const nameEndings = {
  "one-glide": { name: "One Glide", description: "The letters move straight into place and h becomes H on the way.", duration: 980 },
  "stay-lowercase": { name: "Stay Lowercase", description: "One soft hop brings the original letters together as hiroo.", duration: 1000 },
  "left-to-right": { name: "Left to Right", description: "The letters arrive in reading order, starting with H.", duration: 1190 },
  "rise-together": { name: "Rise Together", description: "The letters gather into a word, then rise together into the final spot.", duration: 1400 },
  "quiet-dissolve": { name: "Quiet Dissolve", description: "The remaining letters fade where they are as Hiroo appears in the center.", duration: 660 },
} as const;

export type NameEnding = keyof typeof nameEndings;

export const homeNameEnding = "stay-lowercase" satisfies NameEnding;

export function nameEndingTitle(ending?: NameEnding) {
  return ending === "stay-lowercase" ? introName : introNameTitle;
}

export function isNameEnding(choice: string): choice is NameEnding {
  return Object.prototype.hasOwnProperty.call(nameEndings, choice);
}

function flight(from: Point, to: Point, start: number, duration: number, lift: number): Beat[] {
  return Array.from({ length: 17 }, (_, index) => {
    const time = index / 16;
    const progress = time * time * (3 - 2 * time);
    const horizontal = Math.min(time / 0.86, 1);
    const along = horizontal * horizontal * (3 - 2 * horizontal);
    return pose(start + duration * time, {
      x: from.x + (to.x - from.x) * along,
      y: from.y + (to.y - from.y) * progress - lift * 4 * time * (1 - time),
    }, { easing: "linear" });
  });
}

const inlinePaths = [
  { x: 0.74, y: 0.75 },
  { x: 0.26, y: -0.16 },
  { x: 0.81, y: 0.82 },
  { x: 0.34, y: -0.68 },
  { x: 0.10, y: -0.27 },
];

function inlineFlight(from: Point, to: Point, start: number, duration: number, path: Point, targetScale: number): Beat[] {
  return Array.from({ length: 65 }, (_, index) => {
    const time = index / 64;
    const progress = time * time * (3 - 2 * time);
    const bend = progress * (1 - progress);
    // Each axis stays between its endpoints, and both ease to rest together.
    return pose(start + duration * time, {
      x: from.x + (to.x - from.x) * (progress + path.x * bend),
      y: from.y + (to.y - from.y) * (progress + path.y * bend),
    }, { easing: "linear", scale: 1 + (targetScale - 1) * progress });
  });
}

export function playNameEnding(ending: NameEnding, { scene, title, back, glyphs, start, duration, em, timeline, inlineBioTiming = homeInlineBioTiming, drawInitial }: {
  scene: HTMLElement;
  title: HTMLElement;
  back: Element;
  glyphs: readonly (Point & { element: HTMLElement })[];
  start: number;
  duration: number;
  em: number;
  timeline: ReturnType<typeof createIntroTimeline>;
  inlineBioTiming?: InlineBioTiming;
  drawInitial: (path: SVGPathElement, motion: Animation, from: number, to: number) => void;
}) {
  const { track, fade, handoff } = timeline;
  fade(back, duration - 320, duration - 60);

  if (ending === "quiet-dissolve") {
    for (const glyph of glyphs) {
      track(glyph.element, pose(0, glyph), pose(start, glyph), pose(start + 440, glyph, { opacity: 0 }));
    }
    return fade(title, start + 205, start + 570).finished;
  }

  const bounds = scene.getBoundingClientRect();
  const inlineLanding = scene.querySelector("[data-inline-landing]");
  const glideDuration = inlineBioTiming.glide;
  const name = inlineLanding?.querySelector<HTMLElement>('[data-inline-part="name"]');
  const letters = readLetters(name ?? title, bounds);
  const nameStyle = name && getComputedStyle(name);
  const riseTogether = ending === "rise-together";
  const stagger = ending === "left-to-right";
  const morph = ending === "one-glide";
  const initial = scene.querySelector("[data-intro-capital]");
  const inlineCapital = scene.querySelector("[data-intro-native-capital]");
  const lift = ending === "stay-lowercase" ? [0.72, -0.45, 1.02, 0.36, 0.36] : [1.20, -0.46, 1.05, 0, 0];

  glyphs.forEach((glyph, index) => {
    const to = letters[index];
    if (nameStyle) {
      const targetScale = parseFloat(nameStyle.fontSize) / em;
      const route = inlineFlight(glyph, to, start, glideDuration, inlinePaths[index], targetScale);
      const docked = route[route.length - 1];
      docked.easing = step;
      track(glyph.element, pose(0, glyph), ...route, { ...docked, at: duration, opacity: 0 });

      const ink = getComputedStyle(glyph.element).color;
      track(glyph.element, { at: 0, color: ink }, { at: start, color: ink, easing: "ease-in-out" }, { at: start + glideDuration, color: nameStyle.color });
      return;
    }

    const row = riseTogether ? { x: to.x, y: (bounds.height - title.offsetHeight) / 2 } : to;
    const departure = start + (stagger ? index * 127 : 0);
    const travel = stagger ? 480 : riseTogether ? 650 : 810;
    const route = flight(glyph, row, departure, travel, em * lift[index]);
    if (riseTogether) route.push(pose(start + 695, row), pose(start + 1220, to));
    route[route.length - 1].easing = step;
    const hidden = pose(duration, to, { opacity: 0 });

    if (index === 0 && morph && initial) {
      const path = initial.querySelector("path");
      if (path) {
        track(glyph.element, pose(0, glyph, { easing: step }), pose(departure, glyph, { opacity: 0 }));
        const motion = track(initial, pose(0, glyph, { opacity: 0, easing: step }), ...route, hidden);
        drawInitial(path, motion, departure + 140, departure + 690);
        return;
      }
    }

    if (index === 0 && inlineCapital) {
      const capitalOpacity = (at: number) => Math.max(0, Math.min(1, (at - departure - 125) / 175));
      track(glyph.element, pose(0, glyph), ...route.map((beat) => ({ ...beat, opacity: 1 - capitalOpacity(beat.at) })));
      track(inlineCapital, pose(0, glyph, { opacity: 0 }), ...route.map((beat) => ({ ...beat, opacity: capitalOpacity(beat.at) })), hidden);
      return;
    }

    track(glyph.element, pose(0, glyph), ...route, hidden);
  });

  if (inlineLanding) {
    const greeting = inlineLanding.querySelector('[data-inline-part="greeting"]')!;
    const punctuation = inlineLanding.querySelector('[data-inline-part="punctuation"]')!;
    const punctuationEnd = Math.min(start + glideDuration + 35, duration);
    fade(greeting, start + glideDuration * 0.397, start + glideDuration * 0.832);
    if (inlineBioTiming.revealAfterGlide === undefined) {
      fade(punctuation, punctuationEnd - 120, punctuationEnd);
    }
  }

  return handoff(name ?? title).finished;
}
