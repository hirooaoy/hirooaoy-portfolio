export type InlineBioTiming = {
  glide: number;
  preGlideHold?: number;
  handoffHold?: number;
  revealAfterGlide?: number;
  fadeEase?: string;
  bodyDelay: number;
  bodyFade: number;
  historyDelay: number;
  workDelay: number;
};

export const inlineBioHandoffHold = 80;
export const inlineBioFadeEase = "cubic-bezier(0.22, 0.61, 0.36, 1)";

export const inlineBioTimings = {
  "soft-landing": {
    name: "Soft Landing",
    description: "A 1.12-second glide into place, then a gentle fade into the rest of the bio.",
    glide: 1120, bodyDelay: 140, bodyFade: 560, historyDelay: 140, workDelay: 390,
  },
  "greeting-beat": {
    name: "Greeting Beat",
    description: "A slightly slower glide, then a full beat with just the greeting before the bio fades in.",
    glide: 1050, bodyDelay: 410, bodyFade: 500, historyDelay: 410, workDelay: 620,
  },
  "slow-fade": {
    name: "Slow Fade",
    description: "A small slowdown on the way in, followed by a nearly one-second fade for the bio.",
    glide: 1000, bodyDelay: 150, bodyFade: 930, historyDelay: 150, workDelay: 645,
  },
  "in-layers": {
    name: "In Layers",
    description: "The bio fades in first, then the work-history line, then Selected work.",
    glide: 1060, bodyDelay: 160, bodyFade: 530, historyDelay: 480, workDelay: 740,
  },
  "unhurried": {
    name: "Unhurried",
    description: "The longest glide, a short hold on the greeting, and a gradual fade for the bio and work history.",
    glide: 1280, bodyDelay: 260, bodyFade: 750, historyDelay: 260, workDelay: 680,
  },
} as const satisfies Record<string, InlineBioTiming & { name: string; description: string }>;

export const homeInlineBioTiming: InlineBioTiming = {
  glide: 1320,
  preGlideHold: 180,
  handoffHold: 0,
  revealAfterGlide: -285,
  fadeEase: "cubic-bezier(0.4, 0, 0.3, 1)",
  bodyDelay: 0,
  bodyFade: 1250,
  historyDelay: 0,
  workDelay: 0,
};

export type InlineBioTimingChoice = keyof typeof inlineBioTimings;

export function isInlineBioTiming(choice: string): choice is InlineBioTimingChoice {
  return Object.prototype.hasOwnProperty.call(inlineBioTimings, choice);
}
