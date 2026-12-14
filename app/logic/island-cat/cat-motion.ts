import type { CatDeparture } from "./cat-departures";

export const catWidthInArtwork = 408 / 6144;
export const catAnchorInArtwork = { x: 1205.5 / 1536, y: 581.5 / 1024 };

export function restingCatSize(viewportWidth: number) {
  return Math.min(66, Math.max(44, viewportWidth * 0.086));
}

export type CatPose = {
  x: number;
  y: number;
  size: number;
  angle: number;
  lift: number;
  airOffset: number;
  alert: number;
  crouch: number;
  tuck: number;
  reach: number;
  frontStep: number;
  headTurn: number;
  shake: number;
  stride: number;
  stretch: number;
  shadow: number;
};

const unit = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
const edgeTakeoff = 0.69;
// Measured across the cat's exit path in the transparent illustration.
const paintedEdge = 0.874;

type AdaptiveDeparture = { effort: number; takeoffEffort: number };

function departureTiming(art: Pick<DOMRect, "width" | "height">, maxScroll: number) {
  return {
    firstStep: Math.min(20, art.width * 0.034),
    crossingDistance: Math.min(maxScroll * 0.31, art.height * 0.26),
    followDistance: Math.min(165, maxScroll * 0.24),
  };
}

export function departurePreviewEnd(art: Pick<DOMRect, "width" | "height">, maxScroll: number) {
  const { firstStep, crossingDistance, followDistance } = departureTiming(art, maxScroll);
  return Math.min(maxScroll, firstStep + crossingDistance + followDistance * 0.62);
}

export function littleHopRange(art: Pick<DOMRect, "width" | "height">, maxScroll: number) {
  const { firstStep, crossingDistance } = departureTiming(art, maxScroll);
  return {
    takeoff: firstStep + crossingDistance * edgeTakeoff,
    landing: firstStep + crossingDistance,
  };
}

export function catScrollEffort(scrollSpeed: number) {
  return Math.sqrt(unit((scrollSpeed - 0.10) / 1.4));
}

export function catPose(departure: CatDeparture, viewport: DOMRect, art: DOMRect, restBounds: DOMRect, scroll: number, maxScroll: number, sceneOffset: number, adaptive?: AdaptiveDeparture) {
  const progress = unit(scroll / Math.max(1, maxScroll));
  const { firstStep, crossingDistance, followDistance } = departureTiming(art, maxScroll);
  const effort = adaptive?.effort ?? 0;
  const riseDistance = Math.min(36, art.width * 0.06) * lerp(1, 0.58, effort);
  const rise = ease(unit(scroll / Math.max(1, riseDistance)));
  const time = (scroll - firstStep) / Math.max(1, crossingDistance);
  const crossing = unit(departure.advance?.(unit(time)) ?? time);
  const walk = crossing * crossing * (2 - crossing);
  const beyondPainting = scroll - firstStep - crossingDistance;
  const followBlend = ease(unit(beyondPainting / Math.max(1, followDistance)));
  const following = unit((progress - 0.31) / 0.42);
  const settle = unit((progress - 0.7) / 0.28);
  const park = ease(settle);
  const birthX = art.left - viewport.left + art.width * catAnchorInArtwork.x;
  const birthY = art.top - viewport.top + art.height * catAnchorInArtwork.y + sceneOffset;
  const size = restingCatSize(viewport.width);
  const followX = viewport.width * 0.78 - Math.min(viewport.width * 0.13, 88) * following;
  const followY = viewport.height * 0.61;
  const parkX = restBounds.left - viewport.left + restBounds.width * 0.66;
  const parkY = restBounds.top - viewport.top - 9 + sceneOffset;

  const paintedEdgeY = art.top - viewport.top + art.height * paintedEdge;
  const edgeVisibility = ease(unit((paintedEdgeY - 45) / 65)) * ease(unit((viewport.height - paintedEdgeY + 10) / 45));
  const approach = ease(unit(time / edgeTakeoff));
  const crossingEdge = unit((time - edgeTakeoff) / (1 - edgeTakeoff));
  const edgeTravel = ease(crossingEdge);
  const arc = Math.sin(Math.PI * crossingEdge) ** 2;
  const strength = adaptive ? Math.max(0, adaptive.takeoffEffort * 1.95 - 0.22) : 0;
  const route = adaptive ? {
    x: approach * 0.032 + edgeTravel * 0.017,
    y: approach * (paintedEdge - 0.022 - catAnchorInArtwork.y) + edgeTravel * 0.076,
  } : departure.path?.(walk) ?? { x: 0.044 * walk, y: 0.36 * walk };
  const gesture = adaptive ? undefined : departure.gesture?.(time, 1);
  const hop = adaptive ? arc * strength * edgeVisibility : gesture?.hop ?? 0;
  const airOffset = hop * Math.min(35, art.width * 0.059);
  const paintingX = birthX + art.width * route.x;
  const paintOffset = adaptive ? sceneOffset * (1 - edgeVisibility) : sceneOffset;
  const paintingY = birthY - sceneOffset + paintOffset + art.height * route.y + Math.max(0, beyondPainting) * 0.8;
  const x = lerp(lerp(paintingX, followX, followBlend), parkX, park);
  const y = lerp(lerp(paintingY, followY, followBlend), parkY, park) - airOffset;

  return {
    pose: {
      x: lerp(x, Math.min(viewport.width - size / 2 - 7, Math.max(size / 2 + 7, x)), followBlend),
      y,
      size: lerp(art.width * catWidthInArtwork, size, followBlend),
      angle: adaptive ? hop * lerp(-10, 10, crossingEdge) : gesture?.pitch ?? 0,
      lift: hop,
      airOffset,
      alert: effort * rise * (1 - park),
      crouch: Math.max(1 - rise, ease(unit((settle - 0.66) / 0.34))),
      tuck: unit(hop * 0.88),
      reach: gesture?.reach ?? 0,
      frontStep: adaptive ? arc * (1 - unit(strength)) * edgeVisibility : gesture?.frontStep ?? 0,
      headTurn: gesture?.headTurn ?? 0,
      shake: gesture?.shake ?? 0,
      stride: adaptive ? lerp(0.72, 1.24, effort) : gesture?.stride ?? 1,
      stretch: gesture?.stretch ?? 0,
      shadow: adaptive ? ease(unit((approach - 0.62) / 0.38)) : ease(unit((walk - 0.62) / 0.38)),
    },
    walking: walk > 0,
    canTurn: followBlend > 0.33,
    parked: settle === 1,
  };
}
