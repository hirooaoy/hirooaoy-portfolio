import { readLetters } from "../../../../components/portfolio-intro-motion";
import { createIntroTimeline, pose, release, soft, step, type Beat } from "../../../../components/portfolio-intro-timeline";

export const nameTagIdeas = {
  classic: { name: "Classic Fade", description: "The whole red-and-white sticker fades in around the spaced letters." },
  rise: { name: "Gentle Rise", description: "The sticker rises a little as it appears, and the letters draw closer in the white field." },
  bands: { name: "Bands First", description: "The red bands appear first, followed by the white field and the printed greeting." },
  tilt: { name: "Tilt and Settle", description: "The sticker comes in at a slight angle and gently settles flat around the name." },
  press: { name: "Soft Press", description: "The sticker fades in a touch larger, then settles as if pressed onto the page." },
} as const;

export type NameTagIdea = keyof typeof nameTagIdeas;

const reveal = {
  classic: { fade: [215, 870], settle: 910, handoff: 1220 },
  rise: { fade: [140, 810], settle: 915, handoff: 1235 },
  bands: { fade: [155, 645], settle: 1180, handoff: 1450 },
  tilt: { fade: [170, 900], settle: 1070, handoff: 1390 },
  press: { fade: [190, 755], settle: 960, handoff: 1230 },
} as const satisfies Record<NameTagIdea, { fade: readonly [number, number]; settle: number; handoff: number }>;

export function playNameTag(stage: HTMLElement, idea: NameTagIdea) {
  const bounds = stage.getBoundingClientRect();
  const sticker = stage.querySelector<HTMLElement>("[data-name-tag]")!;
  const name = stage.querySelector<HTMLElement>("[data-tag-name]")!;
  const back = stage.querySelector<HTMLElement>("[data-intro-back]")!;
  const letters = Array.from(stage.querySelectorAll<HTMLElement>("[data-tag-glyph]"));
  const destinations = Array.from(name.children, (letter) => readLetters(letter, bounds)[0]);
  const { fade: [fadeStart, fadeEnd], settle, handoff: duration } = reveal[idea];
  const { animations, track, fade, handoff } = createIntroTimeline(duration);

  function rise(at: number, opacity: number, y: number, angle: number, scale: number, easing = soft): Beat {
    return pose(at, { x: 0, y }, { opacity, angle, scale, easing });
  }

  switch (idea) {
    case "classic":
      fade(sticker, fadeStart, fadeEnd);
      break;
    case "rise":
      track(sticker,
        rise(0, 0, 16, 0, 0.985), rise(fadeStart, 0, 16, 0, 0.985),
        rise(fadeEnd, 1, 0, 0, 1),
      );
      break;
    case "bands":
      track(sticker, { at: 0, opacity: 1 });
      stage.querySelectorAll("[data-tag-band]").forEach((band) => fade(band, fadeStart, fadeEnd));
      fade(stage.querySelector("[data-tag-field]")!, 455, 975);
      fade(stage.querySelector("[data-tag-print]")!, 460, 1060);
      break;
    case "tilt":
      track(sticker,
        rise(0, 0, 11, -9, 0.97), rise(fadeStart, 0, 11, -9, 0.97, release),
        rise(710, 0.87, 1, -2, 1, release), rise(settle, 1, 0, 0, 1),
      );
      break;
    case "press":
      track(sticker,
        rise(0, 0, -2, 0, 1.12), rise(fadeStart, 0, -2, 0, 1.12),
        rise(670, 0.94, 0, 0, 0.992, release), rise(settle, 1, 0, 0, 1),
      );
      break;
  }

  letters.forEach((letter, index) => {
    const from = readLetters(letter, bounds)[0];
    const to = destinations[index];
    const shift = { x: to.x - from.x, y: to.y - from.y };
    track(letter,
      pose(0, { x: 0, y: 0 }), pose(fadeStart + 65, { x: 0, y: 0 }, { easing: release }),
      pose(settle, shift, { easing: step }), pose(duration, shift, { opacity: 0 }),
    );
  });

  fade(back, fadeStart + 130, settle);
  const finished = handoff(name).finished;
  return { animations, finished };
}
