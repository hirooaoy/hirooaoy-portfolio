"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { PortfolioInlineBioCopy } from "./portfolio-inline-bio-copy";
import { takeInlineBioReveal } from "./portfolio-inline-bio-handoff";
import { homeInlineBioTiming, inlineBioFadeEase, type InlineBioTiming } from "./portfolio-inline-bio-timings";
import { inlineBioVersions, type InlineBioVersion } from "./portfolio-inline-bio-versions";
import type { WarmthTreatment } from "./portfolio-inline-bio-warmth";
import styles from "./portfolio-inline-bio.module.css";
import { IntroBack } from "./portfolio-intro";
import { introName } from "./portfolio-intro-motion";
import introStyles from "./portfolio-intro.module.css";
import PortfolioWorkCarousel from "./portfolio-work-carousel";

const glide = "cubic-bezier(0.3, 0.04, 0.22, 1)";
export default function PortfolioInlineBio({ version, preview = false, timing, warmth, children }: { version: InlineBioVersion; preview?: boolean; timing?: InlineBioTiming; warmth?: WarmthTreatment; children?: ReactNode }) {
  const surface = useRef<HTMLElement>(null);
  const revealStart = useRef<number | undefined>(undefined);
  const Surface = preview ? "section" : "main";
  const { duration, greetingAt, bodyAt, workAt } = inlineBioVersions[version];
  const replayStandaloneMotion = preview && !timing;
  const revealTiming = timing ?? homeInlineBioTiming;

  useLayoutEffect(() => {
    const stage = surface.current;
    if (preview || !stage) return;

    const start = revealStart.current ?? takeInlineBioReveal();
    if (start === undefined) return;
    revealStart.current = start;
    const delay = `${Math.max(-revealTiming.bodyFade, start - performance.now())}ms`;
    stage.dataset.inlineBioHandoff = "";
    stage.style.setProperty("--bio-body-delay", delay);
    stage.style.setProperty("--bio-history-delay", delay);
    stage.style.setProperty("--work-reveal-delay", delay);
  }, [preview, revealTiming.bodyFade]);

  useLayoutEffect(() => {
    const stage = surface.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!replayStandaloneMotion || !stage || motion.matches || typeof Element.prototype.animate !== "function") return;

    const part = (name: string) => stage.querySelector<HTMLElement>(`[data-inline-part="${name}"]`)!;
    const source = part("source");
    const bio = part("bio");
    const slot = part("slot");
    const actor = part("actor");
    const from = source.getBoundingClientRect();
    const to = slot.getBoundingClientRect();
    const layout = bio.getBoundingClientRect();
    const sourceStyle = getComputedStyle(source);
    const scale = parseFloat(sourceStyle.fontSize) / parseFloat(getComputedStyle(slot).fontSize);
    const spacing = parseFloat(sourceStyle.letterSpacing) / scale;
    const padding = parseFloat(sourceStyle.paddingInlineStart) / scale;
    const dx = from.x - to.x;
    const dy = from.y - to.y;
    const pullingBack = version === "pull-back";
    const shrinkFirst = version === "shrink-then-slide";
    const makeRoom = version === "make-room";
    const animations: Animation[] = [];

    function play(element: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) {
      const animation = element.animate(frames, { ...options, fill: "both" });
      animations.push(animation);
    }

    const initialTransform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    const start = { letterSpacing: `${spacing}px`, paddingInlineStart: `${padding}px`, easing: glide };
    const end = { transform: "translate(0, 0) scale(1)", letterSpacing: "0px", paddingInlineStart: "0px" };

    if (pullingBack) {
      const transformOrigin = `${to.left - layout.left}px ${to.top - layout.top}px`;
      play(bio, [{ transform: initialTransform, transformOrigin }, { transform: end.transform, transformOrigin }], { duration, easing: glide });
      play(actor, [start, { letterSpacing: end.letterSpacing, paddingInlineStart: end.paddingInlineStart }], { duration });
    } else if (shrinkFirst) {
      const centerX = dx + (from.width - to.width) / 2;
      const centerY = dy + (from.height - to.height) / 2;
      play(actor, [
        { ...start, transform: initialTransform },
        { ...end, transform: `translate(${centerX}px, ${centerY}px) scale(1)`, offset: 0.48, easing: glide },
        end,
      ], { duration });
    } else {
      play(actor, [{ ...start, transform: initialTransform }, end], { duration });
    }

    play(actor, [{ opacity: 1 }, { opacity: 0 }], { duration, easing: "step-end" });
    play(part("name"), [{ opacity: 0 }, { opacity: 1 }], { duration, easing: "step-end" });

    function reveal(name: string, delay: number, shift: Keyframe = {}) {
      play(part(name), [{ opacity: 0, ...shift }, { opacity: 1, left: "0px", top: "0px" }], { delay, duration: 470, easing: inlineBioFadeEase });
    }

    reveal("greeting", greetingAt, makeRoom ? { left: "-10px" } : undefined);
    reveal("punctuation", Math.max(greetingAt, duration - 190));
    reveal("body", bodyAt, makeRoom ? { left: "9px", top: "5px" } : undefined);
    reveal("work-history", bodyAt);

    function clear() {
      animations.forEach((animation) => animation.cancel());
    }

    window.addEventListener("resize", clear, { once: true });
    motion.addEventListener("change", clear, { once: true });
    return () => {
      window.removeEventListener("resize", clear);
      motion.removeEventListener("change", clear);
      clear();
    };
  }, [bodyAt, duration, greetingAt, replayStandaloneMotion, version]);

  const revealStyle = {
    "--bio-fade-ease": revealTiming.fadeEase ?? inlineBioFadeEase,
    "--bio-fade-duration": `${revealTiming.bodyFade}ms`,
    "--bio-body-delay": `${revealTiming.bodyDelay}ms`,
    "--bio-history-delay": `${revealTiming.historyDelay}ms`,
    "--work-reveal-delay": `${replayStandaloneMotion ? workAt : revealTiming.workDelay}ms`,
    "--work-reveal-duration": preview ? undefined : `${revealTiming.bodyFade}ms`,
    "--work-reveal-ease": preview ? undefined : "var(--bio-fade-ease)",
  } as CSSProperties;

  return (
    <Surface ref={surface} className={styles.surface} aria-label="About" data-inline-bio={version} data-inline-bio-arrived={!replayStandaloneMotion || undefined} style={revealStyle}>
      <IntroBack />
      {replayStandaloneMotion && <span aria-hidden="true" data-inline-part="source" className={`${introStyles.title} ${introStyles.name} ${styles.source}`}>{introName}</span>}
      <PortfolioInlineBioCopy withActor={replayStandaloneMotion} warmth={warmth} />
      <PortfolioWorkCarousel />
      {children}
    </Surface>
  );
}
