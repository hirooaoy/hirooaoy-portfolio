"use client";

import { useEffect, useRef, type RefObject } from "react";
import type { IslandCatRig } from "../island-cat/island-cat";
import { storyPose, type StoryMotion, type StoryScene } from "./scroll-story-motion";

const departureEnd = 0.66;
const takeoffWindow = 0.36;
const departureDuration = 4900;
const cameraSpeed = 0.19;

function scrollGoal(scroll: number, range: number, departureScroll: number) {
  if (scroll <= 1 || range <= 1) return 0;
  if (scroll >= range - 1) return 1;
  if (scroll < 18) return scroll / 18 * 0.035;
  return departureEnd + (1 - departureEnd) * Math.max(0, (scroll - departureScroll) / Math.max(1, range - departureScroll));
}

type StoryElements = {
  scroller: RefObject<HTMLDivElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  paper: RefObject<HTMLDivElement | null>;
  art: RefObject<HTMLDivElement | null>;
  heading: RefObject<HTMLElement | null>;
  actor: RefObject<HTMLDivElement | null>;
  rig: RefObject<IslandCatRig | null>;
};

export function useScrollStory(motion: StoryMotion, { scroller, stage, paper, art, heading, actor, rig }: StoryElements) {
  const controls = useRef<{ reset: () => void; play: () => void } | null>(null);

  useEffect(() => {
    const view = scroller.current;
    const canvas = stage.current;
    const page = paper.current;
    const illustration = art.current;
    const print = illustration?.querySelector("img");
    const patch = illustration?.querySelector<HTMLElement>("[data-cat-patch]");
    const repair = patch?.querySelector("img");
    const editorial = heading.current;
    const about = editorial?.querySelector("#cat-study-about");
    const work = editorial?.querySelector("#cat-study-work");
    const cat = actor.current;
    if (!view || !canvas || !page || !illustration || !print || !patch || !repair || !editorial || !about || !work || !cat) return;

    const root = view;
    const story = canvas;
    const sheet = page;
    const artwork = illustration;
    const printedImage = print;
    const cleanPatch = patch;
    const replacementImage = repair;
    const aboutTitle = about;
    const workTitle = work;
    const chapter = editorial;
    const sprite = cat;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene: StoryScene | undefined;
    let camera = 0;
    let cameraEnd = 0;
    let departureScroll = 0;
    let progress = 0;
    let committed = false;
    let animationFrame = 0;
    let previousTime = 0;

    function measure() {
      const bounds = story.getBoundingClientRect();
      const image = artwork.getBoundingClientRect();
      const chapterBounds = chapter.getBoundingClientRect();
      const restSize = Math.min(52, Math.max(27, bounds.width * 0.095));
      const laneInset = restSize / 2 + 2;
      const leftLaneX = Math.max(laneInset, (chapterBounds.left - bounds.left) / 2);
      const rightLaneX = bounds.width - Math.max(laneInset, (bounds.right - chapterBounds.right) / 2);
      const top = bounds.top - camera;
      cameraEnd = Math.max(0, sheet.offsetHeight - bounds.height);
      departureScroll = Math.min(190, Math.max(112, bounds.height * 0.30));
      root.style.setProperty("--story-scroll-range", `${departureScroll + cameraEnd}px`);
      scene = {
        artX: image.left - bounds.left,
        artY: image.top - top,
        artWidth: image.width,
        artHeight: image.height,
        restX: rightLaneX,
        restY: aboutTitle.getBoundingClientRect().top - top + 18,
        workX: rightLaneX,
        workY: workTitle.getBoundingClientRect().top - top + 18,
        endX: rightLaneX - restSize * 1.35,
        endY: chapterBounds.bottom - top + restSize * 1.15 + 14,
        restSize,
        leftLaneX,
        rightLaneX,
        viewportWidth: bounds.width,
        viewportHeight: bounds.height,
      };
      return scene;
    }

    function draw() {
      const layout = scene ?? measure();
      const pan = Math.max(0, (progress - departureEnd) / (1 - departureEnd));
      camera = cameraEnd * pan;
      const { pose, phase, pace, direction } = storyPose(motion, progress, {
        ...layout,
        artY: layout.artY - camera,
        restY: layout.restY - camera,
        workY: layout.workY - camera,
        endY: layout.endY - camera,
      });

      rig.current?.draw(pose, phase, pace, direction);
      sheet.style.transform = `translate3d(0, ${-camera}px, 0)`;
      sprite.style.width = `${pose.size}px`;
      sprite.style.transform = `translate3d(${pose.x}px, ${pose.y}px, 0) translate(-50%, -100%)`;
      sprite.style.setProperty("--cat-angle", `${pose.angle}deg`);
      sprite.style.setProperty("--air", String(pose.lift));
      sprite.style.setProperty("--air-offset", `${pose.airOffset}px`);
      sprite.style.setProperty("--ground-shadow", String(pose.shadow));
      sprite.dataset.parked = String(progress === 1);
      sprite.dataset.active = "true";
      cleanPatch.dataset.show = "true";
      story.dataset.storyProgress = progress.toFixed(4);
    }

    function frame(now: number) {
      animationFrame = 0;
      const ready = !reducedMotion.matches && printedImage.naturalWidth > 0 && replacementImage.naturalWidth > 0;
      if (!ready) {
        root.dataset.enhanced = "false";
        cleanPatch.dataset.show = "false";
        sprite.dataset.active = "false";
        sheet.style.removeProperty("transform");
        story.dataset.storyProgress = "0";
        camera = 0;
        progress = 0;
        committed = false;
        scene = undefined;
        return;
      }

      if (root.dataset.enhanced !== "true") {
        root.dataset.enhanced = "true";
        scene = undefined;
      }

      if (!scene) measure();
      const desired = scrollGoal(root.scrollTop, root.scrollHeight - root.clientHeight, departureScroll);
      if (desired >= departureEnd && progress >= takeoffWindow && progress < departureEnd) committed = true;
      const target = committed ? Math.max(desired, departureEnd) : desired;
      const delta = target - progress;
      const elapsed = previousTime ? Math.min(32, Math.max(1, now - previousTime)) : 16;
      previousTime = now;
      const following = progress > departureEnd || (progress === departureEnd && target > departureEnd);
      // Crossing the whole stage needs more time than settling into the nearby lane.
      const crossStage = motion.follow.cues[0][1] === "left";
      const followTime = crossStage ? Math.max(4200, story.clientWidth * 7.5) : 4200;
      const duration = following ? Math.max(followTime, cameraEnd / cameraSpeed) / (1 - departureEnd) : departureDuration;
      const step = Math.min(elapsed / duration, Math.abs(delta) * (1 - Math.exp(-elapsed / 125)));
      progress = Math.abs(delta) < 0.001 ? target : progress + Math.sign(delta) * step;
      if (progress >= departureEnd) committed = false;
      draw();

      if (progress !== target || (!committed && desired !== target)) schedule();
      else previousTime = 0;
    }

    function schedule() {
      if (!animationFrame) animationFrame = requestAnimationFrame(frame);
    }

    function resize() {
      scene = undefined;
      schedule();
    }

    function revealFocus(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !chapter.contains(target) || !target.matches(":focus-visible")
        || root.dataset.enhanced !== "true") return;
      if (!scene) measure();
      const bounds = story.getBoundingClientRect();
      const focus = target.getBoundingClientRect();
      if (focus.top >= bounds.top + 10 && focus.bottom <= bounds.bottom - 10) return;

      const offset = Math.max(0, Math.min(cameraEnd, camera + focus.top - bounds.top - bounds.height * 0.35));
      root.scrollTop = departureScroll + offset;
      progress = departureEnd + (1 - departureEnd) * offset / Math.max(1, cameraEnd);
      committed = false;
      previousTime = 0;
      draw();
      schedule();
    }

    function reset() {
      root.scrollTop = 0;
      progress = 0;
      committed = false;
      previousTime = 0;
      if (root.dataset.enhanced === "true") draw();
      schedule();
    }

    controls.current = {
      reset,
      play() {
        reset();
        root.scrollTop = root.scrollHeight - root.clientHeight;
        schedule();
      },
    };

    const observer = new ResizeObserver(resize);
    observer.observe(story);
    observer.observe(sheet);
    observer.observe(artwork);
    root.addEventListener("scroll", schedule, { passive: true });
    root.addEventListener("focusin", revealFocus, true);
    printedImage.addEventListener("load", resize);
    replacementImage.addEventListener("load", resize);
    reducedMotion.addEventListener("change", resize);
    schedule();

    return () => {
      controls.current = null;
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
      root.removeEventListener("scroll", schedule);
      root.removeEventListener("focusin", revealFocus, true);
      printedImage.removeEventListener("load", resize);
      replacementImage.removeEventListener("load", resize);
      reducedMotion.removeEventListener("change", resize);
    };
  }, [actor, art, heading, motion, paper, rig, scroller, stage]);

  return controls;
}
