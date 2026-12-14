"use client";

import { useSyncExternalStore } from "react";

export const hoverCues = [
  { id: "tighten", name: "Tighten", detail: "The ring pulls in and its outline gets a little stronger." },
  { id: "bloom", name: "Bloom", detail: "The ring opens up around the pointer." },
  { id: "ticks", name: "Ticks", detail: "Four small marks appear around the ring." },
  { id: "click-label", name: "Click label", detail: "A small Click label appears beside the target." },
  { id: "hand", name: "Hand", detail: "Slate switches to your system’s pointing hand over clickable elements." },
] as const;

export const rippleCues = [
  { id: "single-ripple", name: "Single ripple", detail: "One ring expands and fades when you enter a clickable area." },
  { id: "slow-ripple", name: "Slow ripple", detail: "One ring expands and fades about every two seconds while you hover." },
  { id: "double-ripple", name: "Double ripple", detail: "Two rings roll outward, followed by a pause before the next pair." },
  { id: "breathing-ring", name: "Breathing ring", detail: "The outline grows and contracts smoothly without sending out a separate ring." },
  { id: "blinking-dot", name: "Blinking dot", detail: "The center dot softly brightens twice, then pauses. The outline stays still." },
] as const;

export const slowRippleCues = [
  { id: "ripple-from-ring", name: "From the ring", detail: "The wave starts at the edge of the cursor ring and gently separates." },
  { id: "ripple-fade-in", name: "Fade in", detail: "The wave is already moving outward when it fades into view." },
  { id: "ripple-first-pause", name: "Short pause", detail: "The cursor rests for a moment before the first wave. Later waves keep the same pace." },
  { id: "ripple-soft-edge", name: "Soft edge", detail: "A faint, blurred edge sharpens as the wave moves away from the ring." },
  { id: "ripple-ring-first", name: "Ring first", detail: "The cursor outline brightens briefly, then sends out the wave." },
] as const;

export const allCues = [...hoverCues, ...rippleCues, ...slowRippleCues];
export type CursorHoverCue = (typeof allCues)[number]["id"];

const defaultCue: CursorHoverCue = "ripple-from-ring";
// Start from the chosen portfolio cue after the hover studies.
const storageKey = "portfolio-cursor-hover-cue-v2";
const changeEvent = "portfolio-cursor-hover-change";
let temporaryCue: CursorHoverCue | undefined;

function readCue(): CursorHoverCue {
  if (temporaryCue) return temporaryCue;
  try {
    const saved = window.localStorage.getItem(storageKey);
    return allCues.find(({ id }) => id === saved)?.id ?? defaultCue;
  } catch {
    return defaultCue;
  }
}

function subscribe(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === storageKey) listener();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, listener);
  };
}

export function usePortfolioHoverCue() {
  return useSyncExternalStore(subscribe, readCue, () => defaultCue);
}

export function savePortfolioHoverCue(cue: CursorHoverCue) {
  try {
    window.localStorage.setItem(storageKey, cue);
    temporaryCue = undefined;
  } catch {
    temporaryCue = cue;
  }
  window.dispatchEvent(new Event(changeEvent));
}
