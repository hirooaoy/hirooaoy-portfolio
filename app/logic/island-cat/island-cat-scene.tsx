"use client";

import Image from "next/image";
import { useEffect, useRef, type Ref, type RefObject } from "react";
import original from "../../../public/book-studies/boat-cartoon-transparent.png";
import cleanPlate from "../../../public/book-studies/boat-cartoon-without-cat.png";
import type { PencilColorEntrance } from "../../components/portfolio-illustration-entrances";
import PortfolioIllustrationReveal from "../../components/portfolio-illustration-reveal";
import type { CatDeparture } from "./cat-departures";
import { catPose, catScrollEffort, departurePreviewEnd, littleHopRange, restingCatSize, type CatPose } from "./cat-motion";
import IslandCat, { type IslandCatRig } from "./island-cat";
import styles from "./island-cat-scene.module.css";

export function IslandIllustration({ ref, sizes, pencilEntrance, fadeIn, onArtworkReady, onColorComplete }: {
  ref: Ref<HTMLDivElement>;
  sizes: string;
  pencilEntrance?: PencilColorEntrance;
  fadeIn?: boolean;
  onArtworkReady?: () => void;
  onColorComplete?: () => void;
}) {
  const picture = (
    <Image
      className={styles.picture}
      src={original}
      alt="A black cat sits by a campfire on a small island with tree stumps and one remaining palm. Caption: Maybe I should’ve made a boat."
      sizes={sizes}
      loading="eager"
      data-artwork-picture={fadeIn || undefined}
      onLoad={onArtworkReady}
      onError={onArtworkReady}
      onAnimationEnd={fadeIn ? onColorComplete : undefined}
    />
  );
  return (
    <div ref={ref} className={styles.artwork}>
      {pencilEntrance ? (
        <PortfolioIllustrationReveal entrance="ink" inkVariant={pencilEntrance} play onColorComplete={onColorComplete}>
          {picture}
        </PortfolioIllustrationReveal>
      ) : picture}
      <div className={styles.patch} data-cat-patch aria-hidden="true">
        <Image src={cleanPlate} alt="" sizes={sizes} loading="eager" />
      </div>
    </div>
  );
}

const poseKeys: (keyof CatPose)[] = [
  "x", "y", "size", "angle", "lift", "airOffset", "alert", "crouch", "tuck", "reach", "frontStep", "headTurn", "shake", "stride", "stretch", "shadow",
];

type FollowerProps = {
  artworkRef: RefObject<HTMLDivElement | null>;
  headingId: string;
  departure: CatDeparture;
  scroller?: RefObject<HTMLDivElement | null>;
  playback?: RefObject<number>;
  restart?: RefObject<boolean>;
  adaptiveHop?: boolean;
};

export function IslandCatFollower({ artworkRef, headingId, departure, scroller, playback, restart, adaptiveHop }: FollowerProps) {
  const cat = useRef<HTMLDivElement>(null);
  const rig = useRef<IslandCatRig>(null);

  useEffect(() => {
    const view = scroller?.current;
    const illustration = artworkRef.current;
    const picture = illustration?.querySelector("img");
    const replacement = illustration?.querySelector<HTMLElement>("[data-cat-patch]");
    const repairedImage = replacement?.querySelector("img");
    const sprite = cat.current;
    const heading = document.getElementById(headingId);
    if ((scroller && !view) || !picture || !replacement || !repairedImage || !heading || !sprite) return;

    const scrollTarget = view ?? window;
    const scrollPosition = () => view?.scrollTop ?? window.scrollY;
    const artwork = picture;
    const cleanSpot = replacement;
    const repair = repairedImage;
    const title = heading;
    const actor = sprite;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scheduled = 0;
    let previousFrame = 0;
    let current: CatPose | undefined;
    let motionScroll = scrollPosition();
    let trackedCameraScroll = motionScroll;
    let previousScroll = motionScroll;
    let inputTime = 0;
    let scrollSpeed = 0;
    let takeoffEffort: number | undefined;
    let finishHop = false;
    let phase = 0;
    let pace = 0;
    let facing = 1;
    let turnToward = 1;

    function update(now: number) {
      scheduled = 0;
      const scroll = scrollPosition();
      if (reduced.matches || !artwork.complete || !artwork.naturalWidth || !repair.complete || !repair.naturalWidth) {
        actor.dataset.active = "false";
        actor.dataset.parked = "false";
        actor.dataset.pose = "sitting";
        cleanSpot.dataset.show = "false";
        current = undefined;
        motionScroll = scroll;
        trackedCameraScroll = scroll;
        previousScroll = scroll;
        scrollSpeed = 0;
        takeoffEffort = undefined;
        finishHop = false;
        pace = 0;
        facing = 1;
        turnToward = 1;
        return;
      }

      if (restart?.current) {
        restart.current = false;
        current = undefined;
        motionScroll = scroll;
        trackedCameraScroll = scroll;
        phase = 0;
        pace = 0;
        facing = 1;
        turnToward = 1;
      }

      const elapsed = Math.min(34, Math.max(1, now - previousFrame));
      const artworkBounds = artwork.getBoundingClientRect();
      const root = document.documentElement;
      const viewport = view?.getBoundingClientRect() ?? new DOMRect(0, 0, root.clientWidth, window.innerHeight);
      const maxScroll = view ? view.scrollHeight - view.clientHeight : root.scrollHeight - root.clientHeight;
      const previewEnd = departurePreviewEnd(artworkBounds, maxScroll);
      const autoplay = Boolean(playback?.current);

      if (adaptiveHop) {
        const input = scroll - previousScroll;
        if (input > 0) {
          const speed = Math.min(2.4, input / Math.min(120, Math.max(12, now - inputTime)));
          const weight = speed >= scrollSpeed ? 0.55 : 0.19;
          scrollSpeed = scrollSpeed === 0 ? speed : scrollSpeed + (speed - scrollSpeed) * weight;
        }
        if (input !== 0) inputTime = now;
        if (scroll === 0) scrollSpeed = 0;
        previousScroll = scroll;
      }

      const effort = adaptiveHop ? catScrollEffort(scrollSpeed) : 0;
      const hopRange = adaptiveHop ? littleHopRange(artworkBounds, maxScroll) : undefined;
      if (hopRange && scroll < hopRange.takeoff) finishHop = false;
      const departureDuration = adaptiveHop ? 3700 - 2050 * effort : 2700;
      const followDuration = adaptiveHop ? 2550 - 900 * effort : 2300;
      const rate = Math.max(0.02, motionScroll < previewEnd ? previewEnd / departureDuration : maxScroll / followDuration);
      const motionTarget = finishHop && hopRange ? Math.max(scroll, hopRange.landing) : scroll;
      const scrollGap = motionTarget - motionScroll;
      const motionStep = autoplay ? scrollGap : Math.sign(scrollGap) * Math.min(Math.abs(scrollGap), rate * elapsed);
      motionScroll += motionStep;

      // Keep the chosen jump height until landing, even if the scroll speed changes midair.
      if (hopRange) {
        if (motionScroll < hopRange.takeoff) {
          takeoffEffort = undefined;
          finishHop = false;
        } else {
          takeoffEffort ??= effort;
          finishHop = takeoffEffort > 0.14 && scroll >= hopRange.takeoff;
        }
      }

      // Follow small scrolls against the artwork and keep the cat in view during a large flick.
      const lag = scroll - motionScroll;
      const cameraScroll = motionScroll + Math.max(-12, Math.min(12, lag));
      const sceneOffset = scroll - cameraScroll;
      const headingBounds = title.getBoundingClientRect();
      // On short screens the heading can scroll out of view before the reader reaches the end.
      const headingAtEnd = headingBounds.top + scroll - maxScroll;
      const clearance = restingCatSize(viewport.width) * 465 / 408 + 12;
      const restBounds = !view && headingAtEnd < clearance
        ? new DOMRect(viewport.width * 0.7, viewport.height - 3 - sceneOffset, viewport.width * 0.2, 0)
        : headingBounds;
      const target = catPose(departure, viewport, artworkBounds,
        restBounds, motionScroll, maxScroll, sceneOffset,
        adaptiveHop ? { effort, takeoffEffort: takeoffEffort ?? effort } : undefined);
      const pose = current ?? { ...target.pose };
      const easingDuration = adaptiveHop ? 66 - effort * 27 : 58;
      const step = 1 - Math.exp(-elapsed / easingDuration);
      const previousX = pose.x;
      const previousY = pose.y;
      let difference = 0;
      for (const key of poseKeys) {
        const gap = target.pose[key] - pose[key];
        pose[key] += gap * step;
        difference = Math.max(difference, Math.abs(gap));
      }
      current = pose;
      previousFrame = now;

      const scrollStep = (cameraScroll - trackedCameraScroll) * step;
      trackedCameraScroll += scrollStep;
      const travelX = pose.x - previousX;
      const travelY = pose.y - previousY + scrollStep;
      const distance = Math.hypot(travelX, travelY);
      const stride = pose.size * 0.5 * pose.stride;
      const stepSpeed = adaptiveHop ? Math.abs(motionStep) * 12 : distance * 24;
      const paceTarget = target.walking && !target.parked ? Math.min(1, stepSpeed / elapsed) : 0;
      pace += (paceTarget - pace) * step;
      if (paceTarget > 0.025) {
        const strideDuration = adaptiveHop ? 755 - 355 * effort : autoplay ? 300 : 475;
        const stepPhase = adaptiveHop
          ? elapsed / strideDuration * Math.min(1, paceTarget * 1.6)
          : Math.min(distance / stride, elapsed / (strideDuration * pose.stride));
        phase = (phase + stepPhase) % 1;
      }
      if (target.canTurn && Math.abs(travelX) > 0.38 && pose.crouch < 0.55) {
        turnToward = Math.sign(travelX);
      }
      const targetFacing = !target.canTurn || pose.crouch > 0.6 ? 1 : turnToward;
      facing += (targetFacing - facing) * step;
      rig.current?.draw(pose, phase, pace, facing);

      actor.style.width = `${pose.size}px`;
      actor.style.transform = `translate3d(${pose.x}px, ${pose.y}px, 0) translate(-50%, -100%)`;
      actor.style.setProperty("--cat-angle", `${pose.angle}deg`);
      actor.style.setProperty("--air", `${pose.lift}`);
      actor.style.setProperty("--air-offset", `${pose.airOffset}px`);
      actor.style.setProperty("--ground-shadow", `${pose.shadow}`);
      actor.dataset.active = "true";
      actor.dataset.parked = `${target.parked && difference < 1}`;
      actor.dataset.pose = pose.crouch > 0.92 ? "sitting" : pose.reach > 0.35 ? "reaching" : pose.tuck > 0.38 ? "jumping" : pace > 0.18 ? "walking" : "standing";
      cleanSpot.dataset.show = "true";

      const pendingLanding = finishHop && hopRange ? hopRange.landing - motionScroll : 0;
      if (pendingLanding > 0.05 || Math.abs(motionTarget - motionScroll) > 0.05 || difference > 0.025
        || Math.abs(scrollStep) > 0.07 || Math.abs(paceTarget - pace) > 0.04) {
        scheduled = requestAnimationFrame(update);
      }
    }

    function schedule() {
      if (!scheduled) scheduled = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(view ?? document.documentElement);
    resize.observe(artwork);
    resize.observe(title.closest("section") ?? title);
    artwork.addEventListener("load", schedule);
    repair.addEventListener("load", schedule);
    scrollTarget.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    schedule();

    return () => {
      cancelAnimationFrame(scheduled);
      resize.disconnect();
      artwork.removeEventListener("load", schedule);
      repair.removeEventListener("load", schedule);
      scrollTarget.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, [adaptiveHop, artworkRef, departure, headingId, playback, restart, scroller]);

  return (
    <div className={scroller ? styles.overlay : styles.windowOverlay} aria-hidden="true">
      <div ref={cat} className={styles.cat} data-active="false">
        <IslandCat ref={rig} />
      </div>
    </div>
  );
}
