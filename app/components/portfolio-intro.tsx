"use client";

import Image, { type StaticImageData } from "next/image";
import { useLayoutEffect, useRef, type CSSProperties, type RefObject } from "react";
import PortfolioBackLink from "./portfolio-back-link";
import { nameInitial, outlinePath } from "./portfolio-glyphs";
import { PortfolioInlineBioLanding } from "./portfolio-inline-bio-copy";
import type { InlineBioTiming } from "./portfolio-inline-bio-timings";
import type { IntroCut } from "./portfolio-intro-cuts";
import { isIntroExperiment, playIntroExperiment, type IntroChoice } from "./portfolio-intro-experiments";
import { isLetterPlay, playLetterPlay } from "./portfolio-intro-letter-play";
import { introGreeting, introHeading, introName, introNameTitle, introTitle, playIntro, type IntroSource } from "./portfolio-intro-motion";
import { nameEndingTitle, type NameEnding } from "./portfolio-intro-name-endings";
import styles from "./portfolio-intro.module.css";

export function introChoiceHeading(choice?: IntroChoice, nameEnding?: NameEnding) {
  if (nameEnding) return nameEndingTitle(nameEnding);
  if (choice === "under-the-line") return introNameTitle;
  return isIntroExperiment(choice) || isLetterPlay(choice) ? introTitle : introHeading(choice);
}

export function IntroBack({ revealing = false, inert = revealing }: { revealing?: boolean; inert?: boolean }) {
  return (
    <nav className={styles.back} aria-label="Portfolio" data-intro-back={revealing || undefined} inert={inert || undefined}>
      <PortfolioBackLink variant="soft" animateIn={false} />
    </nav>
  );
}

export default function PortfolioIntro({ source, image, version, cuts, nameEnding, inlineBioTiming, artworkRef, onComplete }: {
  source: IntroSource;
  image: StaticImageData;
  version: IntroChoice;
  cuts?: readonly IntroCut[];
  nameEnding?: NameEnding;
  inlineBioTiming?: InlineBioTiming;
  artworkRef?: RefObject<HTMLDivElement | null>;
  onComplete: (reveal?: Animation) => void;
}) {
  const scene = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const portrait = useRef<HTMLImageElement>(null);
  const experiment = isIntroExperiment(version) ? version : undefined;
  const letterPlay = isLetterPlay(version) ? version : undefined;
  const heading = introChoiceHeading(version, nameEnding);

  useLayoutEffect(() => {
    if (!scene.current || !title.current || !portrait.current) return;
    const stage = scene.current;
    const width = stage.clientWidth;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const playback: { animations: Animation[]; finished: Promise<Animation>; reveal?: Animation } = isLetterPlay(version)
      ? playLetterPlay(stage, title.current, portrait.current, source, version, cuts, nameEnding, inlineBioTiming, artworkRef?.current)
      : isIntroExperiment(version)
        ? playIntroExperiment(stage, title.current, portrait.current, source, version)
        : playIntro(stage, title.current, portrait.current, source, version);
    let completed = false;

    function complete(reveal?: Animation) {
      if (completed) return;
      completed = true;
      onComplete(reveal);
    }

    function adjust() {
      if (motion.matches || stage.clientWidth !== width) complete();
    }

    void playback.finished.then(() => complete(playback.reveal), () => {});
    window.addEventListener("resize", adjust);
    motion.addEventListener("change", adjust);
    return () => {
      completed = true;
      window.removeEventListener("resize", adjust);
      motion.removeEventListener("change", adjust);
      playback.animations.forEach((animation) => animation.cancel());
    };
  }, [artworkRef, cuts, inlineBioTiming, nameEnding, onComplete, source, version]);

  const original = source.letters.map(({ id, text }) => (
    <span key={id} className={styles.letter} data-intro-glyph data-letter-source={letterPlay ? id : undefined}>{text}</span>
  ));
  const [initialLetter, ...remainder] = original;
  const sourceLetters = (
    <>
      {initialLetter}
      <div className={styles.sourceRemainder} data-intro-restore={source.remainderOpacity < 1 || undefined}>
        {remainder}
      </div>
    </>
  );
  const drawsGreeting = experiment === "live-edit" || experiment === "ink-stamp";
  const drawsPrefix = heading === introTitle && (!experiment || experiment === "magnetic-pull" || experiment === "ink-stamp");
  const nameOnly = heading === introNameTitle || Boolean(nameEnding);
  const showMorph = nameEnding ? nameEnding === "one-glide" : heading === introNameTitle;
  const showNativeCapital = nameEnding === "left-to-right" || nameEnding === "rise-together";

  return (
    <div ref={scene} aria-hidden="true" className={styles.scene} data-intro-experiment={experiment} data-intro-letter-play={letterPlay} data-name-ending={nameEnding} style={{
      "--letter-size": `${source.fontSize}px`,
      "--letter-font": source.fontFamily,
      "--portrait-size": `${source.portrait.size}px`,
      "--intro-remainder-opacity": source.remainderOpacity,
    } as CSSProperties}>
      {inlineBioTiming && <PortfolioInlineBioLanding withWork={inlineBioTiming.revealAfterGlide !== undefined} />}
      {experiment ? <div className={styles.experimentSource} data-experiment-source>{sourceLetters}</div> : sourceLetters}
      {drawsGreeting && Array.from(heading, (text, index) => (
        text.trim() && (experiment !== "ink-stamp" || index >= introGreeting.length)
          ? <span key={index} className={styles.letter} data-experiment-letter={index}>{text}</span>
          : null
      ))}
      {drawsPrefix && <span className={styles.letter} data-intro-prefix>{introGreeting.trimEnd()}</span>}
      {showMorph && (
        <span className={styles.letter} data-intro-capital>
          <span className={styles.initialBaseline}>
            <svg width="0.8em" height="1.3em" viewBox="0 -1000 800 1300" fill="currentColor" focusable="false">
              <path d={outlinePath(nameInitial, 0)} />
            </svg>
          </span>
          <span className={styles.initialMetric}>{introName[0]}</span>
        </span>
      )}
      {showNativeCapital && <span className={styles.letter} data-intro-native-capital>{introNameTitle[0]}</span>}
      {showMorph && !nameEnding && (
        <div className={styles.center}><span className={`${styles.title} ${styles.name}`} data-intro-lowercase>{introName}</span></div>
      )}
      {experiment === "live-edit" && <span className={styles.caret} data-experiment-prop />}
      {experiment === "paper-fold" && <span className={styles.crease} data-experiment-prop />}
      {experiment === "portrait-iris" && <span className={styles.iris} data-experiment-prop />}
      {experiment === "ink-stamp" && <span className={styles.ink} data-experiment-prop />}
      {(heading === introTitle || nameOnly) && !experiment && <IntroBack revealing />}
      <Image
        ref={portrait}
        className={styles.portrait}
        data-intro-portrait="actor"
        src={image}
        alt=""
        width={experiment === "portrait-iris" ? 112 : 44}
        height={experiment === "portrait-iris" ? 112 : 44}
        loading="eager"
      />
      <div className={styles.center}>
        <span ref={title} data-intro-title className={nameOnly ? `${styles.title} ${styles.name}` : styles.title}>{heading}</span>
        {experiment && <IntroBack revealing />}
      </div>
    </div>
  );
}
