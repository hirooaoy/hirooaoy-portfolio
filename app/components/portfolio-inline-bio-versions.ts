export const inlineBioVersions = {
  "slide-into-place": {
    name: "Slide Into Place",
    description: "The name shrinks and glides into the sentence in one move. The words fade in as it lands.",
    duration: 790, greetingAt: 550, bodyAt: 625, workAt: 910,
  },
  "shrink-then-slide": {
    name: "Shrink, Then Slide",
    description: "The name shrinks in the center first, then slides into its place in the opening line.",
    duration: 960, greetingAt: 690, bodyAt: 780, workAt: 1030,
  },
  "make-room": {
    name: "Make Room",
    description: "The words move softly into view on either side of the gap as the name joins them.",
    duration: 990, greetingAt: 165, bodyAt: 565, workAt: 990,
  },
  "pull-back": {
    name: "Pull Back",
    description: "The paragraph zooms out as a whole, revealing the words around the name.",
    duration: 1040, greetingAt: 120, bodyAt: 210, workAt: 1030,
  },
  "greeting-first": {
    name: "Greeting First",
    description: "The opening greeting appears with hiroo. The rest of the bio follows a beat later.",
    duration: 710, greetingAt: 365, bodyAt: 845, workAt: 1130,
  },
} as const;

export type InlineBioVersion = keyof typeof inlineBioVersions;

export const homeInlineBioVersion = "greeting-first" satisfies InlineBioVersion;

export function isInlineBioVersion(choice: string): choice is InlineBioVersion {
  return Object.prototype.hasOwnProperty.call(inlineBioVersions, choice);
}
