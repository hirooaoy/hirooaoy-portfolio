const close = { stiffness: 760, damping: 56 };
const glide = { stiffness: 245, damping: 34 };

export const trailingStudies = {
  "soft-close": { name: "Soft ring", motion: "Close", detail: "A translucent center with a short, gentle lag.", spring: close },
  "soft-glide": { name: "Soft ring", motion: "Glide", detail: "The same translucent center with a slower catch-up.", spring: glide },
  "reticle-close": { name: "Reticle", motion: "Close", detail: "A pinpoint center and an outer ring that catches up quickly.", spring: close },
  "reticle-glide": { name: "Reticle", motion: "Glide", detail: "A pinpoint center with a longer, even drift.", spring: glide },
  "reticle-spring": { name: "Reticle", motion: "Spring", detail: "The outer ring passes the center slightly before settling.", spring: { stiffness: 290, damping: 23 } },
} as const;

export const softRingStudies = {
  "soft-fine": { name: "Fine", detail: "A small smoke-gray center and a fine outer line.", spring: close },
  "soft-honey": { name: "Honey", detail: "A warm amber center with a lightly tinted rim.", spring: close },
  "soft-slate": {
    name: "Slate",
    detail: "A cool blue-gray center with a ring that trails farther on longer moves.",
    spring: { stiffness: 410, damping: 42, longTrail: { stiffness: 112, damping: 26, maxDistance: 150 } },
  },
  "soft-feather": { name: "Feather", detail: "A translucent center and a softly blurred rim.", spring: close },
  "soft-glass": { name: "Glass", detail: "A smoky center with a light-catching rim.", spring: close },
} as const;

const followingStudies = { ...trailingStudies, ...softRingStudies };

export type FollowingVariant = keyof typeof followingStudies;
export type FollowingStudy = (typeof followingStudies)[FollowingVariant];

type Point = { x: number; y: number };
type SpringState = Point & { vx: number; vy: number };
type SpringRates = { stiffness: number; damping: number };
type Spring = SpringRates & { longTrail?: SpringRates & { maxDistance: number } };

type CursorFollower = {
  position: Point;
  reset: (target: Point) => void;
  setTarget: (target: Point, now: number) => void;
  advance: (now: number) => boolean;
};

export function getFollowingStudy(variant: string) {
  return Object.hasOwn(followingStudies, variant) ? followingStudies[variant as FollowingVariant] : undefined;
}

function limitTrail(follower: Point, target: Point, maxDistance: number) {
  const distance = Math.hypot(follower.x - target.x, follower.y - target.y);
  if (distance > maxDistance) {
    const ratio = maxDistance / distance;
    follower.x = target.x + (follower.x - target.x) * ratio;
    follower.y = target.y + (follower.y - target.y) * ratio;
  }
}

function advanceSpring(follower: SpringState, target: Point, elapsed: number, spring: Spring) {
  // Small time steps keep the spring stable even when frames arrive late.
  const steps = Math.max(1, Math.ceil(elapsed * 180));
  const step = elapsed / steps;
  for (let index = 0; index < steps; index += 1) {
    const x = target.x - follower.x;
    const y = target.y - follower.y;
    let { stiffness, damping } = spring;
    if (spring.longTrail) {
      // Keep short movements responsive and ease into a slower spring as the gap grows.
      const progress = Math.min(1, Math.max(0, (Math.hypot(x, y) - 14) / 66));
      const blend = progress * progress * (3 - 2 * progress);
      stiffness += (spring.longTrail.stiffness - stiffness) * blend;
      damping += (spring.longTrail.damping - damping) * blend;
    }
    follower.vx += (x * stiffness - follower.vx * damping) * step;
    follower.vy += (y * stiffness - follower.vy * damping) * step;
    follower.x += follower.vx * step;
    follower.y += follower.vy * step;
  }
}

export function createCursorFollower({ spring }: { spring: Spring }): CursorFollower {
  const position = { x: 0, y: 0, vx: 0, vy: 0 };
  const target: Point = { x: 0, y: 0 };
  const maxDistance = spring.longTrail?.maxDistance ?? 68;
  let previousTime: number | undefined;

  function reset(next: Point) {
    Object.assign(target, next);
    Object.assign(position, next, { vx: 0, vy: 0 });
    previousTime = undefined;
  }

  return {
    position,
    reset,
    setTarget(next, now) {
      Object.assign(target, next);
      previousTime ??= now;
      limitTrail(position, target, maxDistance);
    },
    advance(now) {
      const elapsed = Math.min(0.04, Math.max(0, (now - (previousTime ?? now)) / 1000));
      advanceSpring(position, target, elapsed, spring);
      previousTime = now;
      limitTrail(position, target, maxDistance);
      const moving = Math.hypot(target.x - position.x, target.y - position.y) >= 0.15
        || Math.hypot(position.vx, position.vy) >= 2;
      if (!moving) reset(target);
      return moving;
    },
  };
}

export function replayFollowingSample(sample: HTMLElement, study: FollowingStudy) {
  const center = sample.querySelector("[data-follow-center]");
  const ring = sample.querySelector("[data-follow-ring]");
  if (!center || !ring) return;

  const swing = Math.max(8, Math.min(19, ((sample.parentElement?.clientWidth ?? 68) - 32) / 2));
  const movementFrames = 32;
  const frameCount = 66;
  const targetFrames: Keyframe[] = [];
  const ringFrames: Keyframe[] = [];
  const follower = createCursorFollower(study);

  for (let frame = 0; frame <= frameCount; frame += 1) {
    const phase = Math.min(frame / movementFrames, 1) * 2 * Math.PI;
    const target = { x: swing * Math.sin(phase), y: 6 * (Math.cos(phase) - 1) };
    const now = (frame / 60) * 1000;
    follower.setTarget(target, now);
    follower.advance(now);
    targetFrames.push({ transform: `translate(${target.x}px, ${target.y}px)` });
    ringFrames.push({ transform: `translate(${follower.position.x}px, ${follower.position.y}px)` });
  }

  for (const [element, frames] of [[center, targetFrames], [ring, ringFrames]] as const) {
    for (const animation of element.getAnimations()) animation.cancel();
    element.animate(frames, { duration: (frameCount / 60) * 1000 });
  }
}
