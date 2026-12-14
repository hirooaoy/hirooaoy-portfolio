"use client";

import Link from "next/link";
import { useState } from "react";
import PortfolioAbout from "../../components/portfolio-about";
import PortfolioHome from "../../components/portfolio-home";
import PortfolioInlineBio from "../../components/portfolio-inline-bio";
import { inlineBioTimings, isInlineBioTiming, type InlineBioTimingChoice } from "../../components/portfolio-inline-bio-timings";
import { homeInlineBioVersion, inlineBioVersions, isInlineBioVersion, type InlineBioVersion } from "../../components/portfolio-inline-bio-versions";
import { homeIntroCuts, introCuts, isIntroCut, type IntroCut } from "../../components/portfolio-intro-cuts";
import { introExperiments, type IntroChoice } from "../../components/portfolio-intro-experiments";
import { defaultDownwardVersion, downwardVersions, letterPlayVersions } from "../../components/portfolio-intro-letter-play";
import { defaultIntroVersion, introVersions } from "../../components/portfolio-intro-motion";
import { homeNameEnding, isNameEnding, nameEndings, type NameEnding } from "../../components/portfolio-intro-name-endings";
import comparison from "../profile-comparison.module.css";
import styles from "./intro-comparison.module.css";

const galleries = {
  "double-back": { title: "Double Back studies", href: "/profile-studies/transition", options: introVersions, initial: defaultIntroVersion },
  directions: { title: "Intro directions", href: "/profile-studies/transition/directions", options: introExperiments, initial: "live-edit" },
  "letter-play": { title: "Squish studies", href: "/profile-studies/transition/letter-play", options: letterPlayVersions, initial: "squish" },
  downward: { title: "Downward fades", href: "/profile-studies/transition/letter-play/downward", options: downwardVersions, initial: defaultDownwardVersion },
  shorter: { title: "Shorter intros", href: "/profile-studies/transition/shorter", options: introCuts, initial: "trim-the-pauses" },
  "name-endings": { title: "Hiroo endings", href: "/profile-studies/transition/name-endings", options: nameEndings, initial: "one-glide" },
  "inline-bio": { title: "Hiroo in the bio", href: "/profile-studies/transition/inline-bio", options: inlineBioVersions, initial: "slide-into-place" },
  "bio-timing": { title: "Greeting timing", href: "/profile-studies/transition/bio-timing", options: inlineBioTimings, initial: "soft-landing" },
} as const;

type Choice = IntroChoice | IntroCut | NameEnding | InlineBioVersion | InlineBioTimingChoice;

function studyPlayback(choice: Choice) {
  if (isInlineBioTiming(choice)) {
    const timing = inlineBioTimings[choice];
    return {
      introVersion: defaultDownwardVersion,
      introCuts: homeIntroCuts,
      nameEnding: homeNameEnding,
      inlineBioTiming: timing,
      studyEnding: <PortfolioInlineBio version={homeInlineBioVersion} timing={timing} preview />,
    } as const;
  }

  if (isInlineBioVersion(choice)) {
    return {
      introVersion: defaultDownwardVersion,
      introCuts: homeIntroCuts,
      nameEnding: homeNameEnding,
      studyEnding: <PortfolioInlineBio version={choice} preview />,
    } as const;
  }

  if (isNameEnding(choice)) {
    return {
      introVersion: defaultDownwardVersion,
      introCuts: homeIntroCuts,
      nameEnding: choice,
      studyEnding: <PortfolioAbout preview sharedFade nameEnding={choice} />,
    } as const;
  }

  if (isIntroCut(choice)) {
    return {
      introVersion: defaultDownwardVersion,
      introCuts: [choice],
      studyEnding: <PortfolioAbout preview sharedFade={choice === "shared-fade"} />,
    } as const;
  }

  return { introVersion: choice };
}

export default function IntroComparison({ gallery = "double-back" }: { gallery?: keyof typeof galleries }) {
  const { title, options, initial, href } = galleries[gallery];
  const choices = Object.entries(options).map(([id, option]) => ({ id: id as Choice, ...option }));
  const [selected, setSelected] = useState<Choice>(initial);
  const playback = studyPlayback(selected);
  const [run, setRun] = useState(0);
  const current = choices.find(({ id }) => id === selected)!;

  return (
    <main className={comparison.page}>
      <div className={comparison.content}>
        <nav className={styles.navigation} aria-label="Portfolio previews">
          <Link className={comparison.home} href="/">Home</Link>
          {Object.values(galleries).filter((entry) => entry.href !== href).map((entry) => (
            <Link key={entry.href} className={comparison.home} href={entry.href}>{entry.title}</Link>
          ))}
          {gallery === "downward" && (
            <Link className={comparison.home} href="/profile-studies/transition/letter-play/reorder">Letter exchanges</Link>
          )}
        </nav>
        <header className={comparison.header}>
          <div>
            <h1>{title}</h1>
            <p>Choose a version and click the “I” in the sentence.</p>
          </div>
        </header>
        <div className={styles.controls}>
          <div className={styles.versions} role="group" aria-label="Transition version">
            {choices.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                className={comparison.play}
                aria-pressed={selected === id}
                onClick={() => {
                  setSelected(id);
                  setRun((current) => current + 1);
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <button className={styles.reset} type="button" onClick={() => setRun((current) => current + 1)}>Reset preview</button>
        </div>
        <div className={styles.stage}>
          <PortfolioHome key={`${selected}:${run}`} {...playback} study />
        </div>
        <p className={styles.description}>{current.description}</p>
      </div>
    </main>
  );
}
