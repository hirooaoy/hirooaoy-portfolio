"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  artworkHeight, artworkWidth, getIllustrationInkPlan, illustrationFinishDuration, illustrationStrokes, lastStrokeEnd, sceneBottom,
  type IllustrationEntrance, type IllustrationInkEntrance, type IllustrationStroke,
} from "./portfolio-illustration-entrances";
import { outlineCatStroke, quietFlameStroke } from "./portfolio-detailed-pencil";
import { pencilCatOutline } from "./portfolio-painted-cat-outline";
import PortfolioScribble from "./portfolio-scribble";
import { contourFlameStrokes } from "./portfolio-pencil-flame";
import styles from "./portfolio-illustration-reveal.module.css";

type Finish = { delay: number; duration: number; easing?: string };

// The ash patch shows through with watercolor, after the pencil pass has finished.
const ashOutline = [
  "M 77 232 C 87 224 102 222 112 215 C 126 209 141 216 154 210",
  "C 170 201 191 202 209 198 C 231 197 250 200 266 203 C 291 204 311 209 326 214",
  "C 341 219 352 223 365 227 C 381 229 389 233 399 237 C 403 243 385 249 368 252",
  "C 347 253 331 264 314 269 C 300 275 277 276 263 273 C 250 271 233 272 220 269",
  "C 202 269 180 269 167 261 C 149 257 137 252 120 251 C 107 250 92 245 80 246",
  "C 73 246 67 238 77 232 Z",
].join(" ");

function ContourSketch({ outlineOnly, children }: { outlineOnly?: boolean; children: ReactNode }) {
  const paperClipId = "portfolio-contour-paper";
  const cutouts = outlineOnly ? `${ashOutline} ${pencilCatOutline}` : ashOutline;
  const drawnOutlines = outlineOnly ? [outlineCatStroke, quietFlameStroke] : contourFlameStrokes;

  return (
    <div className={styles.contourSketch} data-contour-sketch>
      <div style={{ clipPath: `url("#${paperClipId}")` }}>{children}</div>
      <svg className={styles.geometry} aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={paperClipId} clipPathUnits="objectBoundingBox">
            <path
              d={`M 0 0 H ${artworkWidth} V ${artworkHeight} H 0 Z ${cutouts}`}
              clipRule="evenodd"
              transform={`scale(${1 / artworkWidth} ${1 / artworkHeight})`}
            />
          </clipPath>
        </defs>
      </svg>
      <svg className={styles.drawnOutlines} viewBox={`0 0 ${artworkWidth} ${artworkHeight}`} aria-hidden="true" focusable="false">
        {drawnOutlines.map(({ path, width }) => <path key={path} d={path} strokeWidth={width} />)}
      </svg>
    </div>
  );
}

function MaskStroke({ stroke, clipId }: { stroke: IllustrationStroke; clipId?: string }) {
  const { path, width, delay, duration, easing } = stroke;
  return (
    <path
      className={styles.stroke}
      d={path}
      pathLength="1"
      strokeWidth={width}
      clipPath={clipId ? `url(#${clipId})` : undefined}
      style={{ animationDelay: `${delay}ms`, animationDuration: `${duration}ms`, animationTimingFunction: easing }}
    />
  );
}

function DrawLayer({ strokes, captionStroke, finish = { delay: lastStrokeEnd(strokes), duration: illustrationFinishDuration }, outlineOnly, maskId, children }: {
  strokes: IllustrationStroke[];
  captionStroke?: IllustrationStroke;
  finish?: Finish;
  outlineOnly?: boolean;
  maskId?: string;
  children: ReactNode;
}) {
  const generatedId = useId();
  const id = maskId ?? generatedId;
  const sceneClipId = `${id}-scene`;
  const ink = captionStroke ? [...strokes, captionStroke] : strokes;

  return (
    <div className={styles.layer}>
      <div className={styles.surface} style={{ "--drawing-mask": `url("#${id}")` } as CSSProperties}>
        {children}
      </div>
      <svg className={styles.geometry} aria-hidden="true" focusable="false">
        <defs>
          {captionStroke && (
            <clipPath id={sceneClipId}>
              <rect width={artworkWidth} height={sceneBottom} />
            </clipPath>
          )}
          <mask id={id} x="0" y="0" width="1" height="1" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox">
            <g transform={`scale(${1 / artworkWidth} ${1 / artworkHeight})`}>
              {ink.map((stroke, index) => (
                <MaskStroke
                  key={index}
                  stroke={stroke}
                  clipId={captionStroke && index < strokes.length ? sceneClipId : undefined}
                />
              ))}
              {!outlineOnly && (
                <rect
                  className={styles.finish}
                  width={artworkWidth}
                  height={captionStroke ? sceneBottom : artworkHeight}
                  style={{ animationDelay: `${finish.delay}ms`, animationDuration: `${finish.duration}ms`, animationTimingFunction: finish.easing }}
                />
              )}
            </g>
          </mask>
        </defs>
      </svg>
    </div>
  );
}

function ColorCaptionMask({ id, stroke, fade }: { id: string; stroke?: IllustrationStroke; fade?: Finish }) {
  return (
    <svg className={styles.geometry} aria-hidden="true" focusable="false">
      <defs>
        <mask id={id} x="0" y="0" width="1" height="1" maskUnits="objectBoundingBox" maskContentUnits="objectBoundingBox">
          <g transform={`scale(${1 / artworkWidth} ${1 / artworkHeight})`}>
            <rect width={artworkWidth} height={sceneBottom} fill="white" />
            {fade ? (
              <rect
                className={styles.finish}
                y={sceneBottom}
                width={artworkWidth}
                height={artworkHeight - sceneBottom}
                style={{ animationDelay: `${fade.delay}ms`, animationDuration: `${fade.duration}ms`, animationTimingFunction: fade.easing }}
              />
            ) : stroke && <MaskStroke stroke={stroke} />}
          </g>
        </mask>
      </defs>
    </svg>
  );
}

function InkAndColor({ variant, onColorComplete, children }: {
  variant?: IllustrationInkEntrance;
  onColorComplete?: () => void;
  children: ReactNode;
}) {
  const layers = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const { linework, color, captionStroke, captionFade, sceneFinish, outlineOnly, wash, pencilFade } = getIllustrationInkPlan(variant);
  const colorMaskId = outlineOnly && (captionStroke || captionFade) ? `portfolio-${variant}-color-caption` : undefined;
  const fade = pencilFade
    ? pencilFade.delay + pencilFade.duration
    : wash ? wash.delay + wash.duration - illustrationFinishDuration : lastStrokeEnd(color);

  useEffect(() => {
    let active = true;
    const images = Array.from(layers.current?.querySelectorAll("img") ?? []);
    void Promise.allSettled(images.map((image) => image.decode())).then(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  return (
    <div
      ref={layers}
      className={styles.inkAndColor}
      data-ink-ready={ready}
      data-ink-entrance={pencilFade ? "pencil-fade" : variant}
      data-pencil-variant={pencilFade ? variant : undefined}
      data-pencil-outline={outlineOnly}
    >
      <noscript>
        <style>{`.${styles.inkAndColor} .${styles.surface} { mask-image: none; } .${styles.inkAndColor} .${styles.ink} { display: none; } .${styles.inkAndColor} .${styles.pencilColor} { animation: none; mask-image: none; }`}</style>
      </noscript>
      <div
        aria-hidden="true"
        className={styles.ink}
        style={{ animationDelay: `${fade}ms`, animationDuration: `${illustrationFinishDuration}ms` }}
      >
        <DrawLayer strokes={linework} captionStroke={captionStroke} finish={sceneFinish} outlineOnly={outlineOnly} maskId={pencilFade ? `portfolio-${variant}` : undefined}>
          {outlineOnly || variant === "pencil-detail-contours" ? <ContourSketch outlineOnly={outlineOnly}>{children}</ContourSketch> : children}
        </DrawLayer>
      </div>
      {pencilFade ? (
        <div
          className={styles.pencilColor}
          data-pencil-color
          style={{
            animationDelay: `${pencilFade.delay}ms`,
            animationDuration: `${pencilFade.duration}ms`,
            animationTimingFunction: pencilFade.easing,
            "--color-mask": colorMaskId ? `url("#${colorMaskId}")` : undefined,
          } as CSSProperties}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) onColorComplete?.();
          }}
        >
          {children}
          {colorMaskId && <ColorCaptionMask id={colorMaskId} stroke={captionStroke} fade={captionFade} />}
        </div>
      ) : <DrawLayer strokes={color} finish={wash}>{children}</DrawLayer>}
    </div>
  );
}

export default function PortfolioIllustrationReveal({ entrance, inkVariant, play, onColorComplete, children }: {
  entrance: IllustrationEntrance;
  inkVariant?: IllustrationInkEntrance;
  play: boolean;
  onColorComplete?: () => void;
  children: ReactNode;
}) {
  if (!play) return children;
  if (entrance === "scribble") return <PortfolioScribble effect="draw">{children}</PortfolioScribble>;
  if (entrance === "ink") return <InkAndColor variant={inkVariant} onColorComplete={onColorComplete}>{children}</InkAndColor>;
  return <DrawLayer strokes={illustrationStrokes[entrance]}>{children}</DrawLayer>;
}
