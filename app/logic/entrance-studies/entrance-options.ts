import type { PencilColorEntrance } from "../../components/portfolio-illustration-entrances";
import type { PageScratchPreset } from "../../components/portfolio-scribble";
import type { PageEntranceVariant } from "./page-entrance";

export const contourFirstOption = {
  id: "pencil-detail-contours",
  name: "Contour First",
  detail: "The island, cat, and flame draw in pencil before the watercolor appears.",
} as const;

export const detailedPencilOptions = [
  contourFirstOption,
  { id: "pencil-detail-downward", name: "Fine Downstrokes", detail: "Narrow graphite marks work down the scene." },
  { id: "pencil-detail-shore", name: "Shoreline First", detail: "The island’s shoreline draws in before the rest of the scene." },
  { id: "pencil-detail-cat", name: "Cat and Campfire", detail: "The cat and campfire draw in before the surrounding island." },
  { id: "pencil-detail-hatching", name: "Pencil Hatching", detail: "Layered pencil marks build up the graphite shading." },
] as const satisfies readonly { id: PencilColorEntrance; name: string; detail: string }[];

export const pencilOutlineOptions = [
  { id: "pencil-outline-island", name: "Island Outline", detail: "A light contour traces the shore before the smaller details." },
  { id: "pencil-outline-palm", name: "Palm First", detail: "The palm tree appears before the surrounding lines." },
  { id: "pencil-outline-cat", name: "Cat and Flame", detail: "The cat and flame lead the sketch." },
  { id: "pencil-outline-horizon", name: "Horizon First", detail: "A light horizon line opens the scene." },
  { id: "pencil-outline-sweep", name: "Across the Island", detail: "Light contours advance from left to right." },
] as const satisfies readonly { id: PencilColorEntrance; name: string; detail: string }[];

export const homepageScribbleOptions = [
  { id: "homepage-scribble-original", name: "Original Rhythm", detail: "The homepage’s two-pass rhythm." },
  { id: "homepage-scribble-fine", name: "Fine Scribble", detail: "Narrow, closely spaced strokes." },
  { id: "homepage-scribble-broad", name: "Broad Scribble", detail: "Wider strokes with more space between them." },
  { id: "homepage-scribble-single", name: "One Pass", detail: "A single scratch pass draws the page in." },
  { id: "homepage-scribble-reverse", name: "Right to Left", detail: "Two passes draw in from the right edge." },
] as const satisfies readonly { id: PageScratchPreset; name: string; detail: string }[];

export const scratchOptions = [
  { id: "scratch-original", name: "Rounded Marker", detail: "One stroke sweeps down the page and curls back up." },
  { id: "scratch-slow", name: "Slow Marker", detail: "The same down-and-back stroke at a slower pace." },
  { id: "scratch-tight", name: "Tight Turn", detail: "A narrower stroke with a shallower turn at the bottom." },
  { id: "scratch-loose", name: "Wide Turn", detail: "A longer curve with a deeper turn at the bottom." },
  { id: "scratch-return", name: "Bold Marker", detail: "A thicker stroke with a broad, rounded tip." },
] as const satisfies readonly { id: PageScratchPreset; name: string; detail: string }[];

export const pencilOptions = [
  { id: "pencil-and-color", name: "Top to Bottom", detail: "Pencil strokes work down the scene." },
  { id: "pencil-island-first", name: "Island First", detail: "The island and cat draw in before the surrounding waves." },
  { id: "pencil-horizon-out", name: "Horizon Out", detail: "Pencil marks spread above and below the horizon." },
  { id: "pencil-left-to-right", name: "Left to Right", detail: "Narrow downward strokes advance across the scene." },
  { id: "pencil-caption-last", name: "Bottom to Top", detail: "The pencil starts in the water and works up the scene." },
] as const satisfies readonly { id: PencilColorEntrance; name: string; detail: string }[];

export const earlierPencilIds = [
  "pencil-caption-slanted", "pencil-caption-short-strokes", "pencil-caption-sweep", "pencil-caption-horizon",
] as const satisfies readonly PencilColorEntrance[];

export const earlierOptions = [
  { id: "scribble", name: "Scribble In", detail: "Two sweeping passes from left to right." },
  { id: "center-out", name: "Center Out", detail: "The page opens from the middle toward both margins." },
  { id: "top-down", name: "Line by Line", detail: "Horizontal strokes draw the page in from the top." },
  { id: "crosshatch", name: "Crosshatch", detail: "Two diagonal passes cross as the page appears." },
  { id: "soft-stroke", name: "Soft Stroke", detail: "One continuous sweep with a soft, irregular edge." },
] as const satisfies readonly { id: PageEntranceVariant; name: string; detail: string }[];
