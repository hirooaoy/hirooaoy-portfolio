"use client";

import { useEffect, useRef, type RefObject } from "react";
import { paintedCatOutline } from "../components/portfolio-painted-cat-outline";
import { catAnchorInArtwork, catWidthInArtwork, type CatPose } from "./island-cat/cat-motion";
import IslandCat, { type IslandCatRig, type WallRigPose } from "./island-cat/island-cat";
import styles from "./island-cat/island-cat-scene.module.css";

type FollowerProps = {
  artworkRef: RefObject<HTMLDivElement | null>;
  editorialRef: RefObject<HTMLDivElement | null>;
};

const unit = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const position = unit(value);
  return position * position * (3 - 2 * position);
};
const mix = (start: number, end: number, progress: number) => start + (end - start) * progress;
const easeBetween = (value: number, start: number, end: number) => smooth((value - start) / Math.max(0.001, end - start));
const poseBetween = (time: number, start: number, peak: number, end: number) =>
  easeBetween(time, start, peak) * (1 - easeBetween(time, peak, end));
const arc = (progress: number) => 4 * progress * (1 - progress);
const turnDistance = 45;
// The seated forepaw and its stroke end two units above the bottom of the 408-unit-wide SVG.
const seatedPawInset = 2 / 408;

type CatLayout = {
  art: Pick<DOMRect, "left" | "top" | "width" | "height">;
  editorial: Pick<DOMRect, "bottom" | "right">;
  width: number;
  pageBottom: number;
  maxScroll: number;
};

const riseDistance = (artWidth: number) => Math.min(61, artWidth * 0.105);

function sampleRoute(scroll: number, { maxScroll, art, editorial, width, pageBottom }: CatLayout) {
  const size = art.width * catWidthInArtwork;
  const rise = smooth(scroll / riseDistance(art.width));
  const exit = Math.min(maxScroll * 0.30, Math.min(18, art.width * 0.035) + art.height * 0.36);
  const paintRun = Math.max(1, exit);
  const artStartX = art.left + art.width * catAnchorInArtwork.x;
  const artStartY = art.top + art.height * catAnchorInArtwork.y;
  // Walk diagonally down into the water on the right before leveling out.
  const exitX = art.left + art.width * 0.856;
  const exitY = art.top + art.height * 0.756;
  const paintDrop = exitY - artStartY;
  const paintAdvance = exitX - artStartX;
  const paintProgress = unit(scroll / paintRun);
  const easedPaintProgress = smooth(paintProgress);
  const firstStride = paintProgress * (1 - paintProgress) ** 2;
  const crossing = easedPaintProgress + firstStride * 0.48;
  const artY = artStartY + paintDrop * (easedPaintProgress + firstStride * 0.72);

  // Give the approach, both flights, and the contact poses their own time on the scroll path.
  const afterPainting = Math.max(0, maxScroll - exit);
  const approachLength = Math.min(210, width * 0.43, afterPainting * 0.32);
  const launchLength = Math.min(168, afterPainting * 0.24);
  // Keep wall contact in view during slow scrolling on short screens.
  const wallScrollRoom = Math.max(1, exitY - exit - size * 1.15 - 12);
  const beforeWall = Math.min(1, wallScrollRoom / Math.max(1, approachLength + launchLength));
  const approachRun = approachLength * beforeWall;
  const launchStart = exit + approachRun;
  const launchRun = launchLength * beforeWall;
  const wallStart = launchStart + launchRun;
  const returnRun = Math.min(260, afterPainting * 0.38);
  const pushStart = maxScroll - returnRun;
  const reboundStart = pushStart + returnRun * 0.18;
  const reboundRun = Math.max(1, maxScroll - reboundStart);
  const approach = unit((scroll - exit) / Math.max(1, approachRun));
  const takeoffX = Math.max(exitX, width - size * 1.85 - 3);
  const runwayAdvance = takeoffX - exitX;
  const runwayRun = Math.max(1, approachRun) * 0.81;
  const runwayProgress = unit((scroll - exit) / runwayRun);
  // Match horizontal speed across the join while the descent eases to a flat run.
  const shoreSpeed = 0.55 * Math.min(paintAdvance / paintRun, runwayAdvance / runwayRun);
  const artX = artStartX + paintAdvance * crossing
    - shoreSpeed * paintRun * paintProgress ** 2 * (1 - paintProgress);
  const runwayX = exitX + runwayAdvance * smooth(runwayProgress)
    + shoreSpeed * runwayRun * runwayProgress * (1 - runwayProgress) ** 2;
  const windUp = easeBetween(approach, 0.70, 1);
  const launch = unit((scroll - launchStart) / Math.max(1, launchRun));
  const wall = easeBetween(scroll, wallStart, pushStart);
  const push = easeBetween(scroll, pushStart, reboundStart);
  const rebound = unit((scroll - reboundStart) / reboundRun);
  const settle = easeBetween(rebound, 0.74, 1);

  const bottomAtFullScroll = pageBottom - maxScroll;
  const seatY = pageBottom + size * seatedPawInset;
  const wallX = width - 2.5;
  const contactY = exitY - wallStart;
  const wallEndY = Math.max(contactY, bottomAtFullScroll - size * 1.5 - 30);
  const touchdownX = width - size * 0.8 - 13;
  const firstLift = arc(launch) * size * 0.83;
  const secondLift = arc(rebound) ** 2 * (1 - rebound * 0.28) * size * 0.98;
  const ontoWall = easeBetween(launch, 0.14, 0.94);
  const fromWall = easeBetween(rebound, 0.08, 0.93);
  const angle = -90 * ontoWall * (1 - fromWall);
  const side = easeBetween(launch, 0.17, 0.89);
  const alongX = mix(takeoffX, wallX, easeBetween(launch, 0, 1));
  const away = smooth(rebound);
  // Carry the wall descent into a single page-space arc ending at the seated paw.
  const carry = reboundRun * rebound * (1 - rebound) * mix(1, -0.84, rebound);
  const reboundY = mix(wallEndY + reboundStart, seatY, away) + carry - secondLift;
  // While the cat rolls off the wall, keep its shoulders in the gutter until they clear the copy.
  const tilt = Math.abs(angle) * Math.PI / 180;
  const wallClearance = size * (0.50 * Math.cos(tilt) + 1.11 * Math.sin(tilt));
  const topOfCat = reboundY - size * (1.14 * Math.cos(tilt) + 0.5 * Math.sin(tilt));
  const copyCleared = easeBetween(topOfCat - editorial.bottom, -3, 9);
  const unboundX = mix(wallX, touchdownX, away);
  const reboundX = mix(Math.max(unboundX, Math.min(wallX, editorial.right + wallClearance)),
    unboundX, away * copyCleared);
  let x: number;
  let y: number;
  let stage: string;
  let wallRig: WallRigPose;

  if (scroll < launchStart) {
    x = scroll < exit ? artX : runwayX;
    y = scroll < exit ? artY : exitY;
    stage = scroll < exit ? "painting" : windUp > 0 ? "crouch" : "approach";
    wallRig = { reach: 0, tuck: 0, compress: windUp * 0.91, landing: 0, side: 0 };
  } else if (scroll < wallStart) {
    x = alongX;
    y = exitY - firstLift;
    stage = "launch";
    wallRig = {
      reach: Math.max(poseBetween(launch, 0.01, 0.17, 0.38),
        easeBetween(launch, 0.63, 0.86) * (1 - 0.45 * easeBetween(launch, 0.86, 1))) * 0.93,
      tuck: poseBetween(launch, 0.19, 0.50, 0.80) * 0.91,
      compress: (1 - easeBetween(launch, 0, 0.18)) * 0.91,
      landing: easeBetween(launch, 0.74, 1),
      side,
    };
  } else if (scroll < reboundStart) {
    x = wallX;
    y = mix(contactY, wallEndY, wall) + scroll;
    stage = scroll < pushStart ? "wall" : "push";
    const touch = 1 - easeBetween(scroll, wallStart, wallStart + launchRun * 0.26);
    wallRig = {
      reach: touch * 0.93 * 0.55,
      tuck: 0,
      compress: Math.max(0.48 * poseBetween(touch, 0, 0.48, 1), push),
      landing: touch,
      side: 1,
    };
  } else {
    x = reboundX;
    y = reboundY;
    stage = scroll >= maxScroll ? "parked" : "rebound";
    wallRig = {
      reach: 0.98 * poseBetween(rebound, 0.02, 0.18, 0.41),
      tuck: 0.88 * poseBetween(rebound, 0.19, 0.50, 0.81),
      compress: 1 - easeBetween(rebound, 0, 0.19),
      landing: poseBetween(rebound, 0.54, 0.74, 0.96),
      side: 1,
    };
  }

  const airOffset = Math.max(firstLift, secondLift);
  const pose: CatPose = {
    x,
    y,
    size,
    angle,
    lift: airOffset / Math.max(1, size),
    airOffset,
    alert: 0,
    crouch: Math.max(1 - rise, settle),
    tuck: 0,
    reach: 0,
    frontStep: 0,
    headTurn: 0,
    shake: 0,
    stride: 0.91,
    stretch: 0,
    shadow: smooth((crossing - 0.77) / 0.23),
  };
  const inPainting = Math.hypot(artX - artStartX, artY - artStartY);
  const acrossPage = runwayX - exitX;
  // Advance the wall steps by the distance travelled along the page edge.
  const downEdge = (wallEndY - contactY) * wall + Math.max(0, Math.min(scroll, pushStart) - wallStart);
  const stride = Math.max(34, size * 1.42);
  const wallStride = Math.max(52, stride);
  const runwayPace = smooth(scroll / 35) * (1 - windUp);
  const wallPace = easeBetween(scroll, wallStart, wallStart + launchRun * 0.23) * (1 - push);
  return {
    pose,
    phase: ((inPainting + acrossPage) / stride + downEdge / wallStride) % 1,
    pace: scroll < launchStart ? runwayPace : wallPace,
    direction: 1 - 2 * wallRig.side,
    stage,
    wallRig,
    parked: stage === "parked" && maxScroll > 1 && settle > 0.96,
  };
}

export default function NativeIslandCatFollower({ artworkRef, editorialRef }: FollowerProps) {
  const cat = useRef<HTMLDivElement>(null);
  const paintedCat = useRef<SVGImageElement>(null);
  const rig = useRef<IslandCatRig>(null);

  useEffect(() => {
    const artwork = artworkRef.current;
    const editorial = editorialRef.current?.firstElementChild;
    const image = artwork?.querySelector<HTMLImageElement>("[data-pencil-color] img") ?? artwork?.querySelector("img");
    const patch = artwork?.querySelector<HTMLElement>("[data-cat-patch]");
    const repair = patch?.querySelector("img");
    const actor = cat.current;
    const painted = paintedCat.current;
    const scene = actor?.parentElement;
    if (!artwork || !editorial || !image || !patch || !repair || !actor || !painted || !scene) return;

    const copy = editorial;
    const source = image;
    const cleanSpot = patch;
    const replacement = repair;
    const sprite = actor;
    const paintedSprite = painted;
    const overlay = scene;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let animation = 0;
    let layout: CatLayout | undefined;
    let routePosition = 0;
    let lastFrame = 0;
    let heading: 0 | 1 = 0;
    let turn = 0;
    let seated = true;

    function showPainting() {
      sprite.dataset.active = "false";
      sprite.dataset.parked = "false";
      sprite.dataset.pose = "sitting";
      sprite.dataset.jumpPhase = "painting";
      sprite.dataset.walkingEdge = "false";
      sprite.style.removeProperty("--cat-walking-opacity");
      cleanSpot.dataset.show = "false";
      routePosition = 0;
      lastFrame = 0;
      heading = 0;
      turn = 0;
      seated = true;
    }

    function update(now: number) {
      animation = 0;
      if (reduced.matches || !source.naturalWidth || !replacement.naturalWidth) {
        showPainting();
        layout = undefined;
        return;
      }

      if (!layout) {
        const maxScroll = Math.max(0, root.scrollHeight - root.clientHeight);
        const art = source.getBoundingClientRect();
        const editorial = copy.getBoundingClientRect();
        layout = {
          art: { left: art.left, top: art.top + window.scrollY, width: art.width, height: art.height },
          editorial: { bottom: editorial.bottom + window.scrollY, right: editorial.right },
          width: root.clientWidth,
          pageBottom: overlay.getBoundingClientRect().bottom + window.scrollY,
          maxScroll,
        };
        sprite.style.width = `${art.width * catWidthInArtwork}px`;
      }

      const limit = layout.maxScroll;
      const destination = Math.max(0, Math.min(limit, window.scrollY));
      const previous = Math.min(limit, routePosition);
      const riseRun = riseDistance(layout.art.width);
      const remaining = destination - previous;
      // Ease out of the seated drawing even on a large wheel tick. Carry the
      // easing until it catches up so the end of the first step cannot snap.
      if (Math.abs(remaining) > 0.12 && (lastFrame || Math.min(previous, destination) < riseRun)) {
        const elapsed = lastFrame ? Math.min(32, Math.max(1, now - lastFrame)) : 16;
        const walking = easeBetween(previous, riseRun * 0.15, riseRun * 1.5);
        const response = mix(105, 34, walking);
        const speed = mix(riseRun / 540, 2.4, walking);
        const advance = Math.min(Math.abs(remaining) * -Math.expm1(-elapsed / response), speed * elapsed);
        routePosition = previous + Math.sign(remaining) * advance;
        lastFrame = now;
        schedule();
      } else {
        routePosition = destination;
        lastFrame = 0;
      }
      if (routePosition === 0) {
        showPainting();
        return;
      }

      const delta = routePosition - previous;
      if (delta !== 0) heading = delta < 0 ? 1 : 0;
      // Turn as the cat moves along the route, including when scrolling back up.
      if (seated) turn = heading;
      const turnStep = Math.abs(delta) / turnDistance;
      turn += Math.max(-turnStep, Math.min(turnStep, heading - turn));
      const turnProgress = 1 - Math.abs(heading - turn);

      const { pose, phase, pace, direction, parked, stage, wallRig } = sampleRoute(routePosition, layout);
      const reverse = smooth(turn);
      const walkingBack = heading === 1;
      const alignedPaws = 1 - 2 * Math.abs(turn - heading);
      const riseProgress = unit(routePosition / riseRun);
      const gait = pace * smooth(alignedPaws) * easeBetween(riseProgress, 0.46, 1);
      // Keep the drawn pose in place when a short scroll stops mid-step.
      const openingStep = riseProgress < 1;
      pose.alert = openingStep ? (1 - reverse) * 0.8 : walkingBack ? pose.crouch : 0;
      const stridePhase = walkingBack ? 1 - phase : phase;
      const fromBottom = limit - routePosition;
      const stepLength = Math.min(24, pose.size * 0.68);
      rig.current?.draw(pose, stridePhase, gait, direction * (1 - 2 * reverse), true, {
        ...wallRig,
        reverse,
        openingStep: openingStep ? riseProgress : undefined,
        stepIn: heading === 1 && fromBottom < stepLength ? fromBottom / stepLength : undefined,
        turnPose: turnProgress < 1 ? turnProgress : undefined,
      });
      sprite.style.transform = `translate3d(${pose.x}px, ${pose.y}px, 0) rotate(${pose.angle}deg) translate(-50%, -100%)`;
      // Blend across the weight shift so the walking drawing comes in gradually.
      const walkingOpacity = easeBetween(riseProgress, 0, 0.48);
      sprite.style.setProperty("--cat-walking-opacity", String(walkingOpacity));
      sprite.style.setProperty("--cat-angle", `${pose.angle}deg`);
      sprite.style.setProperty("--air", String(pose.lift));
      sprite.style.setProperty("--air-offset", `${pose.airOffset}px`);
      sprite.style.setProperty("--ground-shadow", String(pose.shadow));
      const radians = pose.angle * Math.PI / 180;
      sprite.style.setProperty("--shadow-x", `${Math.sin(radians) * pose.airOffset}px`);
      sprite.style.setProperty("--shadow-y", `${Math.cos(radians) * pose.airOffset}px`);
      sprite.style.setProperty("--shadow-turn", `${-pose.angle * smooth(pose.lift / 0.32)}deg`);
      sprite.dataset.active = "true";
      sprite.dataset.parked = String(parked);
      seated = pose.crouch > 0.92;
      const airborne = stage === "launch" || stage === "rebound";
      sprite.dataset.pose = seated ? "sitting" : airborne ? "jumping" : gait > 0.16 ? "walking" : "standing";
      sprite.dataset.jumpPhase = stage;
      sprite.dataset.walkingEdge = String(stage === "wall" || stage === "push");
      cleanSpot.dataset.show = "true";
    }

    function schedule() {
      if (!animation) animation = requestAnimationFrame(update);
    }

    function refreshLayout() {
      const paintedUrl = source.currentSrc || source.src;
      if (paintedSprite.getAttribute("href") !== paintedUrl) paintedSprite.setAttribute("href", paintedUrl);
      layout = undefined;
      schedule();
    }

    const observer = new ResizeObserver(refreshLayout);
    observer.observe(source);
    observer.observe(copy);
    observer.observe(root);
    source.addEventListener("load", refreshLayout);
    replacement.addEventListener("load", refreshLayout);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", refreshLayout);
    reduced.addEventListener("change", refreshLayout);
    refreshLayout();

    return () => {
      cancelAnimationFrame(animation);
      observer.disconnect();
      showPainting();
      source.removeEventListener("load", refreshLayout);
      replacement.removeEventListener("load", refreshLayout);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", refreshLayout);
      reduced.removeEventListener("change", refreshLayout);
    };
  }, [artworkRef, editorialRef]);

  return (
    <div className={styles.documentOverlay} aria-hidden="true">
      <div ref={cat} className={styles.cat} data-native-cat data-active="false">
        <div className={styles.nativeCatVisual}>
          <svg className={styles.paintedCat} viewBox="1154.5 465.25 102 116.25" aria-hidden="true" data-painted-cat>
            <defs>
              <clipPath id="about-painted-cat-outline"><path d={paintedCatOutline} /></clipPath>
            </defs>
            <image ref={paintedCat} clipPath="url(#about-painted-cat-outline)" width="1536" height="1024" />
          </svg>
          <div className={styles.walkingCat} data-walking-cat>
            <IslandCat ref={rig} idPrefix="about-island-cat" />
          </div>
        </div>
      </div>
    </div>
  );
}
