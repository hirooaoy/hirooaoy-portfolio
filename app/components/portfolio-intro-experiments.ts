import { introGreeting, introSurvivors, readLetters, type IntroSource, type IntroVersion } from "./portfolio-intro-motion";
import { createIntroTimeline, pose, release, soft, step, type Point } from "./portfolio-intro-timeline";
import type { LetterPlayVersion } from "./portfolio-intro-letter-play";

export const introExperiments = {
  "live-edit": { name: "Live Edit", description: "A caret edits the sentence in place, then types the greeting." },
  "magnetic-pull": { name: "Magnetic Pull", description: "The portrait draws five letters into its orbit and releases them into hiroo." },
  "paper-fold": { name: "Paper Fold", description: "The sentence folds into a crease and opens back up as the greeting." },
  "portrait-iris": { name: "Portrait Iris", description: "The portrait opens a circular window onto the next page." },
  "ink-stamp": { name: "Ink Stamp", description: "The portrait makes one soft landing, leaving hiroo like a fresh impression." },
} as const;

export type IntroExperiment = keyof typeof introExperiments;
export type IntroChoice = IntroVersion | IntroExperiment | LetterPlayVersion;

export function isIntroExperiment(choice?: IntroChoice): choice is IntroExperiment {
  return choice !== undefined && Object.prototype.hasOwnProperty.call(introExperiments, choice);
}

const durations = {
  "live-edit": 3650,
  "magnetic-pull": 3590,
  "paper-fold": 2570,
  "portrait-iris": 2650,
  "ink-stamp": 2920,
} satisfies Record<IntroExperiment, number>;

export function playIntroExperiment(scene: HTMLElement, title: HTMLElement, portrait: HTMLElement, source: IntroSource, experiment: IntroExperiment) {
  const duration = durations[experiment];
  const origin = scene.getBoundingClientRect();
  const { width, height } = origin;
  const { letters, fontSize: em, portrait: photo } = source;
  const firstPhoto = pose(0, photo.initial, { ...photo.initial, opacity: photo.opacity });
  const target = readLetters(title, origin);
  const original = Array.from(scene.querySelectorAll<HTMLElement>("[data-intro-glyph]"));
  const newLetters = Array.from(scene.querySelectorAll<HTMLElement>("[data-experiment-letter]"));
  const sourceLine = scene.querySelector<HTMLElement>("[data-experiment-source]")!;
  const back = scene.querySelector<HTMLElement>("[data-intro-back]")!;
  const prop = scene.querySelector<HTMLElement>("[data-experiment-prop]");
  const { animations, track, fade, handoff } = createIntroTimeline(duration);

  function keepOriginalInPlace() {
    letters.forEach((letter, index) => track(original[index], pose(0, letter)));
  }

  function easePortraitAway() {
    track(portrait, firstPhoto, pose(240, { x: photo.initial.x - 6, y: photo.initial.y - 7 }, { opacity: 0, scale: 0.87 }));
  }

  function liveEdit() {
    const eraseAt = 425;
    const eraseEvery = 55;
    const typeAt = 2030;
    const typedAt = [0, 135, 245, 365, 510, 620, 785, 895, 1070, 1195, 1320, 1440, 1540].map((offset) => typeAt + offset * 0.8);
    const lastOriginal = letters[letters.length - 1];
    const cursor = prop!;
    const lastTarget = target[target.length - 1];
    const cursorBefore = (letter: typeof lastOriginal) => ({ x: letter.x - 1, y: letter.y + em * 0.12 });
    const cursorAfter = (letter: typeof lastOriginal) => cursorBefore({ ...letter, x: letter.x + letter.width + 1 });
    const caret = [pose(0, cursorAfter(lastOriginal), { opacity: 0 }), pose(240, cursorAfter(lastOriginal), { easing: step })];

    easePortraitAway();
    letters.forEach((letter, index) => {
      const at = eraseAt + (letters.length - index - 1) * eraseEvery;
      track(original[index], pose(0, letter, { easing: step }), pose(at, letter, { opacity: 0 }));
    });
    for (let index = letters.length - 1; index >= 0; index--) {
      const at = eraseAt + (letters.length - index - 1) * eraseEvery;
      caret.push(pose(at, cursorBefore(letters[index]), { easing: step }));
    }

    caret[caret.length - 1].easing = soft;
    caret.push(pose(typeAt - 180, cursorBefore(target[0]), { easing: step }));
    target.forEach((letter, index) => caret.push(pose(typedAt[index], cursorAfter(letter), { easing: step })));
    caret[caret.length - 1].easing = soft;
    caret.push(pose(duration - 160, cursorAfter(lastTarget), { opacity: 0 }));
    track(cursor, ...caret);

    newLetters.forEach((glyph) => {
      const index = Number(glyph.dataset.experimentLetter);
      track(glyph, pose(0, target[index], { opacity: 0, easing: step }), pose(typedAt[index], target[index], { easing: step }), pose(duration, target[index], { opacity: 0 }));
    });
    fade(back, typeAt + 780, duration - 120);
    return handoff(title);
  }

  function magneticPull() {
    const pin = { x: width / 2, y: height / 2 - em * 2.8 };
    const flightRadius = em * 2.5;
    const selected = new Map(introSurvivors.map((letter, index) => [letter.id, { ...letter, index }]));
    track(portrait,
      firstPhoto,
      pose(330, photo.lifted, { angle: -7 }),
      pose(1050, pin, { scale: 1.28, angle: 5 }),
      pose(1910, pin, { scale: 1.24, angle: -3 }),
      pose(2620, { x: pin.x, y: pin.y - em * 0.75 }, { scale: 0.86, opacity: 0 }),
    );

    letters.forEach((letter, index) => {
      const kept = selected.get(letter.id);
      if (!kept) {
        const at = 780 + Math.min(150, Math.abs(letter.x - pin.x) * 1.15);
        track(original[index], pose(0, letter), pose(at, letter), pose(at + 640, { x: letter.x + (letter.x - pin.x) * 0.08, y: letter.y + 3 }, { opacity: 0, scale: 0.96 }));
        return;
      }

      const phase = 0.8 + kept.index * Math.PI * 0.4;
      const ringPoint = (angle: number): Point => ({ x: pin.x + Math.cos(angle) * flightRadius - letter.width / 2, y: pin.y + Math.sin(angle) * em * 1.6 - letter.height / 2 });
      const dock = target[introGreeting.length + kept.titleIndex];
      const timing = kept.index * 45;
      const orbit = Array.from({ length: 13 }, (_, frameIndex) => {
        const progress = frameIndex / 12;
        return pose(1470 + timing + 770 * progress, ringPoint(phase + 1.55 * progress), { angle: 11 - 7 * progress, easing: "linear" });
      });
      track(original[index],
        pose(0, letter), pose(420 + timing, letter),
        pose(940 + timing, { x: letter.x * 0.38 + pin.x * 0.62, y: pin.y + em * 1.42 }, { angle: -9 }),
        ...orbit,
        pose(2560 + timing, { x: dock.x + (ringPoint(phase + 1.55).x - dock.x) * 0.26, y: dock.y - em * 0.8 }, { angle: -3 }),
        pose(3020 + timing, dock, { easing: step }),
        pose(duration, dock, { opacity: 0 }),
      );
    });

    const prefix = scene.querySelector("[data-intro-prefix]")!;
    track(prefix, pose(0, target[0], { opacity: 0 }), pose(2860, target[0], { opacity: 0 }), pose(3340, target[0], { easing: step }), pose(duration, target[0], { opacity: 0 }));
    fade(back, 2860, 3340);
    return handoff(title);
  }

  function paperFold() {
    keepOriginalInPlace();
    easePortraitAway();
    const left = Math.min(...letters.map(({ x }) => x));
    const right = Math.max(...letters.map(({ x, width: advance }) => x + advance));
    const crease = prop!;
    crease.style.width = `${right - left + em * 1.2}px`;
    const creaseOrigin = { x: left - em * 0.6, y: height / 2 };
    const flat = "perspective(560px) rotateX(0deg) scaleX(1)";
    track(sourceLine,
      { at: 0, transform: flat, opacity: 1 },
      { at: 230, transform: flat, opacity: 1, easing: soft },
      { at: 1050, transform: "perspective(560px) rotateX(-88deg) scaleX(0.88)", opacity: 0.15 },
      { at: 1120, transform: "perspective(560px) rotateX(-90deg) scaleX(0.87)", opacity: 0 },
    );
    track(crease,
      pose(0, creaseOrigin, { opacity: 0, squash: 0.65 }),
      pose(630, creaseOrigin, { opacity: 0, squash: 0.65 }),
      pose(1110, creaseOrigin, { opacity: 0.53, squash: 0.65 }),
      pose(1460, creaseOrigin, { opacity: 0.28, squash: 0.65 }),
      pose(2040, creaseOrigin, { opacity: 0, squash: 0.65 }),
    );
    fade(back, 1710, 2240);
    return track(title,
      { at: 0, opacity: 0, transform: "perspective(510px) rotateX(88deg) scaleX(0.89)" },
      { at: 1130, opacity: 0, transform: "perspective(510px) rotateX(88deg) scaleX(0.89)", easing: soft },
      { at: 1990, opacity: 1, transform: "perspective(510px) rotateX(0deg) scaleX(1)" },
    );
  }

  function portraitIris() {
    keepOriginalInPlace();
    const center = { x: photo.lifted.x, y: photo.lifted.y - em * 0.35 };
    const seed = photo.size * 1.62;
    const farthest = Math.hypot(Math.max(center.x, width - center.x), Math.max(center.y, height - center.y));
    const aperture = prop!;
    aperture.style.left = `${center.x}px`;
    aperture.style.top = `${center.y}px`;
    aperture.style.width = `${seed * 2}px`;
    aperture.style.height = `${seed * 2}px`;
    const noEdge = "0 0 0 0.5px #8a796300";
    track(portrait,
      firstPhoto,
      pose(430, center, { scale: 1.18, angle: -7 }),
      pose(920, center, { scale: 3.24, angle: 0 }),
      pose(1160, center, { scale: 3.24, opacity: 0 }),
    );
    track(aperture,
      { at: 0, transform: "scale(0)", opacity: 0, boxShadow: noEdge },
      { at: 860, transform: "scale(0.84)", opacity: 0, boxShadow: noEdge },
      { at: 1110, transform: "scale(1)", opacity: 1, boxShadow: "0 0 0 0.5px #8a796366", easing: soft },
      { at: 2200, transform: `scale(${(farthest + 2) / seed})`, opacity: 1, boxShadow: noEdge },
    );
    fade(back, 1690, 2310);
    return fade(title, 1580, 2260);
  }

  function inkStamp() {
    keepOriginalInPlace();
    const nameStart = target[introGreeting.length];
    const nameEnd = target[target.length - 1];
    const center = { x: (nameStart.x + nameEnd.x + nameEnd.width) / 2, y: nameStart.y + nameStart.height / 2 };
    const ink = prop!;
    const width = nameEnd.x + nameEnd.width - nameStart.x;
    ink.style.width = `${width * 1.13}px`;
    const shadow = { x: center.x - width * 0.565, y: center.y + em * 0.27 };
    const prefix = scene.querySelector("[data-intro-prefix]")!;

    track(sourceLine, { at: 0, opacity: 1 }, { at: 560, opacity: 1, easing: soft }, { at: 1120, opacity: 0 });
    track(portrait,
      firstPhoto,
      pose(420, photo.lifted, { scale: 1.06, angle: -8 }),
      pose(920, { x: center.x, y: center.y - em * 2.5 }, { scale: 1.27, angle: -12 }),
      pose(1240, center, { scale: 1.42, squash: 0.73, angle: -3, easing: release }),
      pose(1570, { x: center.x + em * 0.38, y: center.y - em * 1.53 }, { scale: 1.12, angle: 7 }),
      pose(2010, { x: center.x + em * 0.69, y: center.y - em * 2.21 }, { scale: 0.93, angle: 11, opacity: 0 }),
    );
    track(ink, pose(0, shadow, { opacity: 0 }), pose(950, shadow, { opacity: 0 }), pose(1240, shadow, { opacity: 0.4 }), pose(1660, shadow, { opacity: 0 }));
    newLetters.forEach((glyph) => {
      const index = Number(glyph.dataset.experimentLetter);
      if (index < introGreeting.length) return;
      const position = target[index];
      track(glyph,
        { ...pose(0, position, { opacity: 0 }), filter: "blur(1.2px)" },
        { ...pose(1210, position, { opacity: 0 }), filter: "blur(1.2px)" },
        { ...pose(1490, position, { opacity: 1 }), filter: "blur(0.55px)" },
        { ...pose(1900, position, { easing: step }), filter: "blur(0px)" },
        pose(duration, position, { opacity: 0 }),
      );
    });
    track(prefix, pose(0, target[0], { opacity: 0 }), pose(1820, target[0], { opacity: 0 }), pose(2370, target[0], { easing: step }), pose(duration, target[0], { opacity: 0 }));
    fade(back, 1820, 2370);
    return handoff(title);
  }

  const play = {
    "live-edit": liveEdit,
    "magnetic-pull": magneticPull,
    "paper-fold": paperFold,
    "portrait-iris": portraitIris,
    "ink-stamp": inkStamp,
  } satisfies Record<IntroExperiment, () => Animation>;
  const finished = play[experiment]().finished;
  return { animations, finished };
}
