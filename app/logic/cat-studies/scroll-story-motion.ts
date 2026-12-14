import { catAnchorInArtwork, catWidthInArtwork, type CatPose } from "../island-cat/cat-motion";

type TravelCue = readonly [time: number, position: number];
type PoseGesture = Pick<CatPose, "alert" | "angle" | "frontStep" | "headTurn" | "reach" | "shake" | "stretch">;
type FollowLane = "left" | "right" | "about" | "work" | "end";
type FollowHeight = number | "above-about" | "about" | "work" | "end";
type FollowCue = readonly [time: number, lane: FollowLane, height: FollowHeight];

type FollowRoute = {
  cues: readonly FollowCue[];
  cadence?: number;
  glance?: (progress: number) => Partial<PoseGesture>;
  rest?: (progress: number) => number;
};

export type StoryMotion = {
  id: string;
  name: string;
  description: string;
  travel: readonly TravelCue[];
  hop?: (time: number) => number;
  gesture?: (time: number) => Partial<PoseGesture>;
  detour?: number;
  stride?: number;
  follow: FollowRoute;
};

export type StoryScene = {
  artX: number;
  artY: number;
  artWidth: number;
  artHeight: number;
  restX: number;
  restY: number;
  workX: number;
  workY: number;
  endX: number;
  endY: number;
  leftLaneX?: number;
  rightLaneX?: number;
  restSize: number;
  viewportWidth: number;
  viewportHeight: number;
};

const clip = (value: number) => Math.min(1, Math.max(0, value));
const mix = (start: number, end: number, amount: number) => start + (end - start) * amount;

function ease(time: number, start: number, end: number) {
  const interval = clip((time - start) / (end - start));
  return interval * interval * (3 - 2 * interval);
}

function lift(time: number, start: number, end: number) {
  const interval = clip((time - start) / (end - start));
  return Math.sin(Math.PI * Math.min(interval, 1 - interval)) ** 2;
}

// On this route the bottom of the paint varies between 0.866 and 0.877 of the image.
const paperY = 0.932;
const paperX = 0.834;
const launchPoint = (0.852 - catAnchorInArtwork.y) / (paperY - catAnchorInArtwork.y);

export const storyMotions: readonly StoryMotion[] = [
  {
    id: "steady-walk",
    name: "Along the right margin",
    description: "The cat walks out and keeps an even pace down the right margin as you read.",
    travel: [[0.074, 0], [0.575, 1]],
    follow: {
      cues: [[0, "right", 0.61], [0.4, "right", 0.61], [0.76, "right", 0.66], [1, "right", 0.66]],
    },
  },
  {
    id: "wake-and-stretch",
    name: "A pause at About",
    description: "After a stretch, the cat sits by the About section for a moment, then gets up and follows.",
    travel: [[0.213, 0], [0.590, 1]],
    gesture: (time) => ({ stretch: 0.98 * lift(time, 0.072, 0.249) }),
    follow: {
      cues: [[0, "right", 0.65], [0.33, "about", "about"], [0.62, "about", "about"], [0.85, "right", 0.57], [1, "right", 0.57]],
      rest: (time) => ease(time, 0.29, 0.37) * (1 - ease(time, 0.56, 0.66)),
      glance: (time) => ({ headTurn: -0.42 * lift(time, 0.32, 0.62) }),
    },
  },
  {
    id: "one-paw-first",
    name: "Across to the left margin",
    description: "One tentative paw steps out. The cat crosses the space above About and follows along the left margin.",
    travel: [[0.079, 0], [0.348, launchPoint], [0.463, launchPoint], [0.584, 1]],
    gesture: (time) => ({
      reach: 0.83 * lift(time, 0.335, 0.491),
      headTurn: 0.24 * lift(time, 0.334, 0.482),
    }),
    follow: {
      cues: [[0, "left", "above-about"], [0.43, "left", "above-about"], [0.69, "left", 0.55], [1, "left", "work"]],
      cadence: 1.15,
    },
  },
  {
    id: "soft-hop",
    name: "Hop and keep company",
    description: "A soft hop takes the cat off the painting. It stays next to the copy at reading height.",
    travel: [[0.084, 0], [0.402, launchPoint], [0.551, 1]],
    hop: (time) => 0.86 * lift(time, 0.402, 0.551),
    gesture: (time) => ({
      angle: -7 * lift(time, 0.4, 0.48) + 4 * lift(time, 0.481, 0.553),
    }),
    follow: {
      cues: [[0, "right", 0.53], [0.34, "right", 0.46], [0.67, "right", 0.46], [1, "right", 0.49]],
      glance: (time) => ({ alert: 0.32 * lift(time, 0.23, 0.72) }),
    },
  },
  {
    id: "a-step-down",
    name: "A few steps behind",
    description: "The front paws step off first. The cat hangs back near the bottom and catches up as The work comes into view.",
    travel: [[0.084, 0], [0.368, launchPoint - 0.028], [0.446, launchPoint + 0.022], [0.574, 1]],
    gesture: (time) => ({
      frontStep: 0.94 * lift(time, 0.367, 0.549),
      angle: 8 * lift(time, 0.367, 0.535),
    }),
    follow: {
      cues: [[0, "right", 0.76], [0.34, "right", 0.86], [0.65, "right", 0.85], [1, "right", "work"]],
      cadence: 0.74,
      glance: (time) => ({ alert: 0.32 * lift(time, 0.64, 0.92) }),
    },
  },
  {
    id: "last-glance",
    name: "Look over The work",
    description: "The cat looks back at the campfire on the way out, then turns toward The work and sits alongside it.",
    travel: [[0.074, 0], [0.225, 0.35], [0.34, 0.35], [0.573, 1]],
    gesture: (time) => ({
      headTurn: -0.97 * lift(time, 0.208, 0.357),
      alert: 0.28 * lift(time, 0.208, 0.371),
    }),
    follow: {
      cues: [[0, "right", 0.66], [0.43, "right", 0.55], [0.7, "work", "work"], [1, "work", "work"]],
      rest: (time) => ease(time, 0.69, 0.81),
      glance: (time) => ({ headTurn: -0.8 * lift(time, 0.67, 0.96), alert: 0.3 * lift(time, 0.69, 0.99) }),
    },
  },
  {
    id: "around-the-edge",
    name: "Meet you below",
    description: "The cat takes the long way out, moves a little ahead of the reading position, and waits below the copy.",
    travel: [[0.068, 0], [0.587, 1]],
    detour: -0.087,
    gesture: (time) => ({
      angle: -4 * lift(time, 0.094, 0.332) + 3 * lift(time, 0.337, 0.554),
    }),
    follow: {
      cues: [[0, "right", 0.59], [0.32, "right", 0.76], [0.63, "right", 0.86], [0.85, "right", "end"], [1, "end", "end"]],
      cadence: 1.18,
      rest: (time) => ease(time, 0.86, 0.96),
    },
  },
  {
    id: "quiet-sneak",
    name: "Quiet reader",
    description: "The cat takes small, low steps beside the text, with a brief peek toward the words.",
    travel: [[0.088, 0], [0.592, 1]],
    stride: 0.69,
    gesture: (time) => ({
      stretch: 0.49 * lift(time, 0.112, 0.59),
      angle: 3 * lift(time, 0.158, 0.587),
    }),
    follow: {
      cues: [[0, "right", 0.58], [0.33, "right", 0.61], [0.58, "right", 0.69], [1, "right", 0.75]],
      cadence: 0.63,
      glance: (time) => ({ stretch: 0.43 * lift(time, 0.05, 0.94), headTurn: -0.64 * lift(time, 0.36, 0.73) }),
    },
  },
  {
    id: "two-light-hops",
    name: "A playful step between sections",
    description: "Two little hops leave the painting. The cat walks beside About and lifts a paw as The work comes into view.",
    travel: [[0.075, 0], [0.36, 0.603], [0.442, launchPoint], [0.464, launchPoint], [0.585, 1]],
    hop: (time) => 0.42 * lift(time, 0.36, 0.442) + 0.62 * lift(time, 0.464, 0.585),
    follow: {
      cues: [[0, "right", 0.65], [0.33, "right", 0.53], [0.57, "right", 0.65], [0.82, "right", "work"], [1, "right", 0.59]],
      glance: (time) => ({
        reach: 0.42 * lift(time, 0.53, 0.74),
        angle: -5 * lift(time, 0.52, 0.75),
        alert: 0.38 * lift(time, 0.51, 0.79),
      }),
    },
  },
  {
    id: "shake-off-the-sand",
    name: "Rest after the last line",
    description: "The cat shakes off the sand, pads down the page, and stretches out after the last line.",
    travel: [[0.073, 0], [0.502, 1]],
    gesture: (time) => ({
      shake: Math.sin((time - 0.504) * 105) * 0.86 * lift(time, 0.504, 0.638),
    }),
    follow: {
      cues: [[0, "right", 0.64], [0.5, "right", 0.63], [0.77, "right", "end"], [1, "end", "end"]],
      cadence: 0.83,
      glance: (time) => ({ stretch: 0.81 * lift(time, 0.79, 0.97) }),
    },
  },
];

function traveled(cues: readonly TravelCue[], time: number) {
  let [previousTime, previousPosition] = cues[0];
  for (let index = 1; index < cues.length; index++) {
    const [nextTime, nextPosition] = cues[index];
    if (time <= nextTime) return mix(previousPosition, nextPosition, ease(time, previousTime, nextTime));
    previousTime = nextTime;
    previousPosition = nextPosition;
  }
  return previousPosition;
}

function followPoint(cue: FollowCue, scene: StoryScene) {
  const [, lane, height] = cue;
  const margin = scene.restSize * 0.52 + 3;
  const rightLane = scene.rightLaneX ?? scene.viewportWidth - margin;
  const footerX = Math.max(rightLane - scene.restSize * 1.3, scene.endX);
  const roomBelowCopy = scene.viewportHeight - 8 - scene.endY;
  const laneX = {
    left: scene.leftLaneX ?? margin,
    right: rightLane,
    about: scene.restX,
    work: scene.workX,
    end: mix(rightLane, footerX, ease(roomBelowCopy, 0, 90)),
  }[lane];
  const anchorY = typeof height === "number" ? scene.viewportHeight * height : {
    "above-about": scene.restY - 43,
    about: scene.restY,
    work: scene.workY,
    end: scene.endY,
  }[height];
  return {
    x: Math.max(margin, Math.min(scene.viewportWidth - margin, laneX)),
    y: Math.max(scene.restSize * 1.18 + 7, Math.min(scene.viewportHeight - 8, anchorY)),
  };
}

function followed(route: FollowRoute, time: number, scene: StoryScene) {
  let previous = route.cues[0];
  for (const next of route.cues.slice(1)) {
    if (time <= next[0]) {
      const amount = ease(time, previous[0], next[0]);
      const start = followPoint(previous, scene);
      const end = followPoint(next, scene);
      return { x: mix(start.x, end.x, amount), y: mix(start.y, end.y, amount) };
    }
    previous = next;
  }
  return followPoint(previous, scene);
}

export function storyPose(motion: StoryMotion, progress: number, scene: StoryScene) {
  const time = clip(progress);
  const { artX, artY, artWidth, artHeight, restSize, restY, viewportWidth, viewportHeight } = scene;
  const travel = traveled(motion.travel, time);
  const worldRate = (traveled(motion.travel, time + 0.001) - traveled(motion.travel, time - 0.001)) / 0.002;
  const stagger = lift(travel, 0, 1) * (motion.detour ?? 0);
  const paintingX = artX + artWidth * (mix(catAnchorInArtwork.x, paperX, travel) + stagger);
  const paintingY = artY + artHeight * mix(catAnchorInArtwork.y, paperY, travel);
  const artSize = artWidth * catWidthInArtwork;
  const air = motion.hop?.(time) ?? 0;
  const airOffset = air * artSize * 0.55;
  const followTime = clip((time - 0.661) / (1 - 0.661));
  const route = motion.follow;
  const isLeft = route.cues[0][1] === "left";
  const laneChangeEnd = isLeft ? mix(0.41, 0.63, ease(viewportWidth, 380, 760)) : 0.30;
  const enterLane = ease(followTime, 0, laneChangeEnd);
  const joinHeight = ease(followTime, 0, 0.26);
  const follow = followed(route, followTime, scene);
  const followerGestures = route.glance?.(followTime);
  const gesture = followTime === 0 ? motion.gesture?.(time) ?? {} : followerGestures ?? {};
  const rest = route.rest?.(followTime) ?? 0;
  const finish = ease(followTime, 0.85, 0.99);
  const cadence = route.cadence ?? 1;
  const walkingPace = 0.89 * clip(worldRate / 3.35);
  const followPace = 0.8 * ease(followTime, 0.004, 0.075) * (1 - Math.max(rest, finish));
  const sit = Math.max(1 - ease(time, 0.013, 0.105), rest, finish);
  const stride = mix(motion.stride ?? 1, Math.min(1, cadence), joinHeight);
  const worldDistance = Math.hypot((paperX - catAnchorInArtwork.x) * artWidth, (paperY - catAnchorInArtwork.y) * artHeight);
  const steps = worldDistance / Math.max(1, artSize * 0.75 * (motion.stride ?? 1));
  const phase = (travel * steps + 8 * cadence * followTime) % 1;
  const size = mix(artSize, restSize, joinHeight);
  const followY = isLeft && followTime < laneChangeEnd
    ? mix(Math.min(follow.y, restY - 43), follow.y, ease(followTime, laneChangeEnd * 0.9, laneChangeEnd))
    : follow.y;
  const groundY = mix(paintingY, followY, joinHeight);
  const direction = isLeft ? 1 - 2 * ease(followTime, 0.008, 0.105) * (1 - ease(followTime, 0.9, 0.99)) : 1;
  const pose: CatPose = {
    x: mix(paintingX, follow.x, enterLane),
    y: (followTime > 0 ? Math.max(size * 1.17 + 7, Math.min(viewportHeight - 8, groundY)) : groundY) - airOffset,
    size,
    angle: gesture.angle ?? 0,
    lift: air,
    airOffset,
    alert: gesture.alert ?? 0,
    crouch: sit,
    tuck: clip(air * 1.04),
    reach: gesture.reach ?? 0,
    frontStep: gesture.frontStep ?? 0,
    headTurn: gesture.headTurn ?? 0,
    shake: gesture.shake ?? 0,
    stride,
    stretch: gesture.stretch ?? 0,
    shadow: ease(travel, 0.75, 1),
  };
  return { pose, phase, pace: Math.max(walkingPace, followPace), direction };
}
