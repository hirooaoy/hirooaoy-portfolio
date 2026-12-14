"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import profile from "../../public/portfolio-profile.png";
import PortfolioHeadline from "./portfolio-headline";
import { PortfolioInlineBioLanding } from "./portfolio-inline-bio-copy";
import { rememberInlineBioReveal } from "./portfolio-inline-bio-handoff";
import type { InlineBioTiming } from "./portfolio-inline-bio-timings";
import PortfolioIntro, { IntroBack, introChoiceHeading } from "./portfolio-intro";
import type { IntroCut } from "./portfolio-intro-cuts";
import type { IntroChoice } from "./portfolio-intro-experiments";
import { isLetterPlay } from "./portfolio-intro-letter-play";
import { introNameTitle, introTitle, measureIntro, type IntroSource } from "./portfolio-intro-motion";
import type { NameEnding } from "./portfolio-intro-name-endings";
import type { ProjectReveal } from "./portfolio-projects";
import PortfolioScribble from "./portfolio-scribble";
import styles from "./portfolio-home.module.css";
import introStyles from "./portfolio-intro.module.css";

export default function PortfolioHome({ artwork, headlineTypeface, logicHref = "/logic", projects, introVersion, introCuts, nameEnding, inlineBioTiming, studyEnding, study = false, autoPlayIntro = false }: {
  artwork?: ReactNode;
  headlineTypeface?: string;
  logicHref?: string;
  projects?: ProjectReveal;
  introVersion?: IntroChoice;
  introCuts?: readonly IntroCut[];
  nameEnding?: NameEnding;
  inlineBioTiming?: InlineBioTiming;
  studyEnding?: ReactNode;
  study?: boolean;
  autoPlayIntro?: boolean;
}) {
  const router = useRouter();
  const surface = useRef<HTMLElement>(null);
  const headline = useRef<HTMLDivElement>(null);
  const artworkRef = useRef<HTMLDivElement>(null);
  const [erasing, setErasing] = useState(false);
  const [intro, setIntro] = useState<IntroSource>();
  const [introResult, setIntroResult] = useState<"complete" | "handoff">();
  const introComplete = Boolean(introResult);
  const keepIntroDuringHandoff = introResult === "handoff";
  const finish = useCallback(() => router.push(logicHref), [logicHref, router]);
  const finishIntro = useCallback((reveal?: Animation) => {
    const keepIntro = !study && reveal && rememberInlineBioReveal(reveal);
    setIntroResult(keepIntro ? "handoff" : "complete");
    if (!study) router.push("/about");
  }, [router, study]);

  const openIntro = useCallback(() => {
    if (erasing || intro || introComplete) return true;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const source = !reduced && typeof Element.prototype.animate === "function" && headline.current && surface.current
      ? measureIntro(headline.current, surface.current)
      : undefined;

    if (source) {
      setIntro(source);
      return true;
    }

    if (study) finishIntro();
    return study;
  }, [erasing, finishIntro, intro, introComplete, study]);

  useEffect(() => {
    if (!autoPlayIntro || intro || introComplete) return;

    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled && !openIntro()) router.push("/about");
    });
    return () => { cancelled = true; };
  }, [autoPlayIntro, intro, introComplete, openIntro, router]);

  function openLogic() {
    if (erasing || intro) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    setErasing(true);
  }

  const openingIntro = Boolean(intro || introComplete);
  const hideIntroArtwork = openingIntro && (introComplete || !isLetterPlay(introVersion));
  const heading = introChoiceHeading(introVersion, nameEnding);
  const nameOnly = heading === introNameTitle || Boolean(nameEnding);

  function setSurface(element: HTMLElement | null) {
    surface.current = element;
  }

  const Surface = study ? "div" : "main";
  const previewEnding = introComplete && study ? studyEnding : undefined;
  const homeClass = artwork ? `${styles.home} ${styles.withArtwork}` : styles.home;

  return (
    <Surface ref={setSurface} className={homeClass} data-opening={erasing} data-intro-opening={openingIntro || undefined} data-hide-intro-artwork={hideIntroArtwork || undefined} data-intro-study={study || undefined} data-intro-cut={introCuts?.join(" ")}>
      {!previewEnding && artwork && <div ref={artworkRef} className={styles.artwork}>{artwork}</div>}
      {!previewEnding && (
        <div ref={headline} className={styles.headline} inert={openingIntro || undefined}>
          <PortfolioScribble effect={erasing ? "erase" : undefined} onEraseComplete={finish}>
            <PortfolioHeadline
              as={study ? "p" : "h1"}
              className={headlineTypeface ?? "text-2xl"}
              morph={!headlineTypeface}
              hoverOnly
              projects={projects}
              profile={{ image: profile, variant: "lift", motion: "tilt" }}
              logicLink={study ? undefined : { href: logicHref, portal: { active: false, enter: openLogic } }}
              introLink={introVersion ? { href: "/about", play: openIntro } : undefined}
            />
          </PortfolioScribble>
        </div>
      )}
      {introVersion && intro && (!introComplete || keepIntroDuringHandoff) && (
        <PortfolioIntro source={intro} image={profile} version={introVersion} cuts={introCuts} nameEnding={nameEnding} inlineBioTiming={inlineBioTiming} artworkRef={artworkRef} onComplete={finishIntro} />
      )}
      {previewEnding}
      {introComplete && !previewEnding && !keepIntroDuringHandoff && (
        <>
          {inlineBioTiming ? <PortfolioInlineBioLanding settled /> : (
            <div className={introStyles.center}>
              <p className={nameOnly ? `${introStyles.title} ${introStyles.name}` : introStyles.title} role="status">{heading}</p>
            </div>
          )}
          {(heading === introTitle || nameOnly) && <IntroBack inert={!study} />}
        </>
      )}
    </Surface>
  );
}
