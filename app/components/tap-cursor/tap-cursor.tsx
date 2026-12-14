"use client";

import { useEffect, useRef } from "react";
import { createCursorFollower, getFollowingStudy, type FollowingVariant } from "./following-cursor";
import { usePortfolioHoverCue, type CursorHoverCue } from "./hover-cues";
import { createSurfaceReader } from "./surface-contrast";
import styles from "./tap-cursor.module.css";

export type CursorVariant =
  | "soft-ring" | "ink-dot" | "reticle" | "soft-square" | "crosshair"
  | "ink-loop" | "orbit" | "aperture" | "echo" | "margin-note"
  | FollowingVariant;

const buttonInputTypes = ':is([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="image"])';
const clickableTargets = `a[href], button, summary, [role="button"], [role="link"], input${buttonInputTypes}`;

const nativeCursorTargets = [
  "[data-cursor-studies]",
  `input:not(${buttonInputTypes})`,
  "textarea",
  "select",
  "[contenteditable]",
  "iframe",
  "dialog",
  'button[aria-haspopup="dialog"]',
  "video[controls]",
  ".cursor-grab",
  ".cursor-grabbing",
  ".cursor-sparkles",
].join(", ");

export function CursorGlyph({ variant, darkSurface }: { variant: CursorVariant; darkSurface?: boolean }) {
  const follow = getFollowingStudy(variant);
  if (follow) {
    return (
      <span
        className={styles.followGlyph}
        data-motion-sample={variant}
        data-shape={follow.name === "Reticle" ? "reticle" : "soft-ring"}
        data-dark-surface={darkSurface || undefined}
        aria-hidden="true"
      >
        <span className={styles.followRing} data-follow-ring />
        <span className={styles.followCenter} data-follow-center />
      </span>
    );
  }
  return <span className={styles.glyph} data-variant={variant} aria-hidden="true" />;
}

export function CursorHoverSample({ cue }: { cue: CursorHoverCue }) {
  return (
    <span className={styles.hoverSample} data-hover-cue={cue} data-over-control aria-hidden="true">
      {cue === "hand" ? <span className={styles.handSample}>☝︎</span> : <CursorGlyph variant="soft-slate" />}
      {cue === "click-label" && <span className={styles.cue}>Click</span>}
    </span>
  );
}

export function PortfolioTapCursor() {
  const cue = usePortfolioHoverCue();
  return <TapCursor variant="soft-slate" scope="portfolio" hoverCue={cue} />;
}

export default function TapCursor({ variant, scope = "preview", hoverCue }: {
  variant: CursorVariant;
  scope?: "portfolio" | "preview";
  hoverCue?: CursorHoverCue;
}) {
  const cursorRef = useRef<HTMLSpanElement>(null);
  const pointerRef = useRef<HTMLSpanElement>(null);
  const impactRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const surface = cursor?.parentElement;
    const pointer = pointerRef.current;
    const impact = impactRef.current;
    if (!cursor || !surface || !pointer || !impact) return;

    const listeners = new AbortController();
    const pointerOptions = { capture: true, passive: true, signal: listeners.signal };
    const supportsCustomCursor = window.matchMedia("(any-pointer: fine) and (any-hover: hover) and (forced-colors: none)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const rings = Array.from(impact.children);
    const study = getFollowingStudy(variant);
    const follower = study ? createCursorFollower(study) : undefined;
    const backdropProbe = "invert(1) brightness(1)";
    const supportsBackdrop = CSS.supports("backdrop-filter", backdropProbe) || CSS.supports("-webkit-backdrop-filter", backdropProbe);
    const isDarkSurface = variant === "soft-slate" && !supportsBackdrop ? createSurfaceReader() : undefined;
    const target = { x: 0, y: 0 };
    let frame: number | undefined;
    let pulses: Animation[] = [];
    let tintFrame: number | undefined;
    let surfaceTarget: Element | undefined;

    const refreshTint = () => {
      if (!isDarkSurface || !surfaceTarget || tintFrame !== undefined) return;
      tintFrame = requestAnimationFrame(() => {
        tintFrame = undefined;
        if (surfaceTarget?.isConnected) cursor.toggleAttribute("data-dark-surface", isDarkSurface(target.x, target.y));
      });
    };

    const placeRing = () => {
      if (!follower) return;
      pointer.style.setProperty("--ring-offset-x", `${follower.position.x - target.x}px`);
      pointer.style.setProperty("--ring-offset-y", `${follower.position.y - target.y}px`);
    };

    const stopFollowing = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
    };

    const resetFollower = () => {
      stopFollowing();
      follower?.reset(target);
      placeRing();
    };

    const followFrame = (now: number) => {
      if (!follower || reducedMotion.matches) {
        resetFollower();
        return;
      }

      const moving = follower.advance(now);
      placeRing();
      frame = moving ? requestAnimationFrame(followFrame) : undefined;
    };

    const clearPulses = () => {
      for (const pulse of pulses) pulse.cancel();
      pulses = [];
    };

    const hide = () => {
      cursor.removeAttribute("data-visible");
      cursor.removeAttribute("data-pressed");
      cursor.removeAttribute("data-over-link");
      cursor.removeAttribute("data-over-control");
      cursor.removeAttribute("data-cue-below");
      if (tintFrame !== undefined) cancelAnimationFrame(tintFrame);
      tintFrame = undefined;
      surfaceTarget = undefined;
      stopFollowing();
      clearPulses();
    };

    const update = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" || !supportsCustomCursor.matches ||
        !(event.target instanceof Element) || !surface.contains(event.target) ||
        (scope === "portfolio" && event.target.closest(nativeCursorTargets))
      ) {
        hide();
        return;
      }

      if (isDarkSurface) {
        surfaceTarget = event.target;
        refreshTint();
      }

      const link = event.target.closest("a[href]");
      const hit = hoverCue ? event.target.closest(`${clickableTargets}, label`) : null;
      const control = hit instanceof HTMLLabelElement && hit.control?.matches(clickableTargets) ? hit.control : hit;
      const overControl = Boolean(
        control?.matches(clickableTargets) && surface.contains(control) &&
        !control.matches(":disabled") && !control.closest('[aria-disabled="true"], [inert]'),
      );
      const cueAnchor = hoverCue === "click-label" && overControl ? hit : variant === "margin-note" ? link : null;
      if (cueAnchor) {
        const bounds = cueAnchor.getBoundingClientRect();
        const below = bounds.top < 26;
        const clearance = hoverCue === "click-label" ? 18 : 15;
        const cueOffset = below
          ? Math.max(clearance, bounds.bottom - event.clientY + 8)
          : Math.min(-clearance, bounds.top - event.clientY - 8);
        const cueX = Math.max(26, Math.min(window.innerWidth - 26, event.clientX)) - event.clientX;
        cursor.toggleAttribute("data-cue-below", below);
        pointer.style.setProperty("--cue-offset", `${cueOffset}px`);
        pointer.style.setProperty("--cue-horizontal-offset", `${cueX}px`);
      }

      const position = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      pointer.style.transform = position;
      if (follower) {
        const targetMoved = target.x !== event.clientX || target.y !== event.clientY;
        target.x = event.clientX;
        target.y = event.clientY;
        if (!cursor.hasAttribute("data-visible") || reducedMotion.matches) {
          resetFollower();
        } else if (targetMoved) {
          follower.setTarget(target, performance.now());
          placeRing();
          if (frame === undefined) frame = requestAnimationFrame(followFrame);
        }
      }
      cursor.toggleAttribute("data-visible", true);
      cursor.toggleAttribute("data-pressed", (event.buttons & 1) !== 0);
      cursor.toggleAttribute("data-over-link", Boolean(link));
      cursor.toggleAttribute("data-over-control", overControl);

      if (event.type === "pointerdown" && event.button === 0 && !reducedMotion.matches) {
        clearPulses();
        impact.style.transform = position;
        const ringCount = cursor.dataset.variant === "echo" ? 2 : 1;
        pulses = rings.slice(0, ringCount).map((ring, index) =>
          ring.animate(
            [{ opacity: 0.82, scale: "0.78" }, { opacity: 0, scale: "1.65" }],
            { duration: 345, delay: index * 90, easing: "cubic-bezier(0.18, 0.7, 0.35, 1)" },
          ),
        );
      }
    };

    const handleExit = (event: PointerEvent) => {
      if (!event.relatedTarget) hide();
    };

    for (const type of ["pointerover", "pointermove", "pointerdown", "pointerup"] as const) {
      window.addEventListener(type, update, pointerOptions);
    }
    window.addEventListener("pointerout", handleExit, pointerOptions);
    window.addEventListener("pointercancel", hide, pointerOptions);
    window.addEventListener("blur", hide, { signal: listeners.signal });
    document.addEventListener("visibilitychange", hide, { signal: listeners.signal });
    supportsCustomCursor.addEventListener("change", hide, { signal: listeners.signal });
    if (isDarkSurface) {
      window.addEventListener("click", refreshTint, pointerOptions);
      window.addEventListener("scroll", refreshTint, pointerOptions);
      window.addEventListener("transitionend", (event) => {
        if (event.propertyName === "background-color" && event.target instanceof Element && surfaceTarget && event.target.contains(surfaceTarget)) {
          refreshTint();
        }
      }, pointerOptions);
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", refreshTint, { signal: listeners.signal });
    }

    return () => {
      listeners.abort();
      hide();
    };
  }, [hoverCue, scope, variant]);

  return (
    <span ref={cursorRef} className={styles.cursor} data-cursor-scope={scope} data-variant={variant} data-hover-cue={hoverCue} aria-hidden="true">
      <span ref={impactRef} className={styles.impact}>
        <span className={styles.ripple} />
        <span className={styles.ripple} />
      </span>
      <span ref={pointerRef} className={styles.pointer}>
        <CursorGlyph variant={variant} />
        {variant === "margin-note" && <span className={styles.cue}>Open ↗</span>}
        {hoverCue === "click-label" && <span className={styles.cue}>Click</span>}
      </span>
    </span>
  );
}
