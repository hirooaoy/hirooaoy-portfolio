export type Point = { x: number; y: number };
export type Beat = Keyframe & { at: number };

export const soft = "cubic-bezier(0.3, 0.02, 0.2, 1)";
export const release = "cubic-bezier(0.24, 0.67, 0.25, 1)";
export const step = "step-end";

export function pose(at: number, { x, y }: Point, options: { opacity?: number; scale?: number; angle?: number; easing?: string; squash?: number } = {}): Beat {
  const { opacity = 1, scale = 1, angle = 0, easing = soft, squash = 1 } = options;
  return { at, opacity, easing, transform: `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale}, ${scale * squash})` };
}

export function createIntroTimeline(duration: number) {
  const animations: Animation[] = [];

  function track(element: Element, ...beats: Beat[]) {
    const last = beats[beats.length - 1];
    if (last.at < duration) beats.push({ ...last, at: duration });
    const animation = element.animate(beats.map(({ at, ...beat }) => ({ ...beat, offset: at / duration })), { duration, fill: "both" });
    animations.push(animation);
    return animation;
  }

  function fade(element: Element, from: number, to: number, easing = release) {
    return track(element, { at: 0, opacity: 0 }, { at: from, opacity: 0, easing }, { at: to, opacity: 1 });
  }

  function handoff(title: Element) {
    return track(title, { at: 0, opacity: 0, easing: step }, { at: duration, opacity: 1 });
  }

  return { animations, track, fade, handoff };
}
