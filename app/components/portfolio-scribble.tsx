"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./portfolio-scribble.module.css";

const duration = 700;
const pause = 90;
const padding = 20;
const edgeAllowance = 12;
const passes = [
  { spacing: 18, slant: 7, width: 9, start: 0, end: 0.73 },
  { spacing: 9, slant: 0, width: 16, start: 0.23, end: 1 },
];

const roundedMarker = { duration: 1050, weight: 0.55, lean: 0.018, turnDepth: 0.12 };

type HomepageScratch = {
  duration: number;
  spacingScale: number;
  widthScale: number;
  single?: boolean;
  reverse?: boolean;
};

const homepageScratchPresets: Record<
  "homepage-scribble-original" | "homepage-scribble-fine" | "homepage-scribble-broad" | "homepage-scribble-single" | "homepage-scribble-reverse",
  HomepageScratch
> = {
  "homepage-scribble-original": { duration, spacingScale: 1, widthScale: 1 },
  "homepage-scribble-fine": { duration: 750, spacingScale: 0.72, widthScale: 0.72 },
  "homepage-scribble-broad": { duration: 720, spacingScale: 1.4, widthScale: 1.45 },
  "homepage-scribble-single": { duration: 740, spacingScale: 1.22, widthScale: 1.28, single: true },
  "homepage-scribble-reverse": { duration, spacingScale: 1, widthScale: 1, reverse: true },
};

const pageScratchPresets = {
  "scratch-original": roundedMarker,
  "scratch-slow": { ...roundedMarker, duration: 1450 },
  "scratch-tight": { duration: 990, weight: 0.525, lean: 0.006, turnDepth: 0.085 },
  "scratch-loose": { duration: 1150, weight: 0.60, lean: 0.038, turnDepth: 0.18 },
  "scratch-return": { ...roundedMarker, weight: 0.66 },
  ...homepageScratchPresets,
};

export type PageScratchPreset = keyof typeof pageScratchPresets;

function scribble(width: number, height: number, spacing: number, slant: number, point = (x: number, y: number) => `${x} ${y}`) {
  let path = `M ${point(-16, height + 11)}`;
  const count = Math.ceil((width + 38) / spacing);
  for (let index = 0; index < count; index++) {
    const up = index % 2 === 0;
    const x = -16 + spacing * (index + 1) + (up ? slant : -slant);
    const y = up ? -11 : height + 11;
    const bend = Math.sin(index * 1.7) * 3;
    path += ` Q ${point(x - spacing / 3 + bend, height * 0.53)} ${point(x, y + bend)}`;
  }
  return path;
}

function homepagePageStrokes(width: number, height: number, preset: HomepageScratch) {
  const compact = width <= 440;
  const headlineWidth = compact ? 184 : 292.203125;
  const headlineHeight = compact ? 64 : 32;
  const xScale = width / headlineWidth;
  const yScale = height / headlineHeight;
  const lean = Math.min(0.34, Math.max(compact ? 0.19 : 0, width * 0.66 / height));
  const fieldWidth = (width + height * lean) / xScale;
  const anchor = preset.reverse ? fieldWidth * xScale : 0;

  // Stretch the existing zigzag once across the document. The shared shear keeps both passes leaning together.
  function project(x: number, y: number) {
    const pageY = y * yScale;
    const pageX = anchor + x * xScale * (preset.reverse ? -1 : 1) - pageY * lean;
    return `${pageX.toFixed(2)} ${pageY.toFixed(2)}`;
  }

  const profiles = preset.single ? [{ ...passes[1], start: 0 }] : passes;
  return profiles.map(({ spacing, slant, width: brush, start, end }) => ({
    path: scribble(fieldWidth, headlineHeight, spacing * preset.spacingScale, slant * preset.spacingScale, project),
    strokeWidth: brush * xScale * preset.widthScale + (compact && end === 1 ? 3 : 0),
    start,
    end,
  }));
}

function fullPageStroke(width: number, height: number, { weight, lean, turnDepth }: typeof roundedMarker) {
  const strokeWidth = width * weight;
  const top = -strokeWidth / 2 - 1;
  // At quarter-width, each leg covers its half as it reaches the bottom edge.
  const turnControl = height + width * turnDepth * 1.8;
  const topLeft = width * (0.25 + lean);
  const bottomLeft = width * (0.25 - lean);
  const bottomRight = width * (0.75 - lean);
  const topRight = width * (0.75 + lean);
  const path = [
    `M ${topLeft} ${top}`,
    `C ${topLeft} ${height * 0.22} ${bottomLeft} ${height * 0.65} ${bottomLeft} ${height}`,
    `C ${bottomLeft} ${turnControl} ${bottomRight} ${turnControl} ${bottomRight} ${height}`,
    `C ${bottomRight} ${height * 0.65} ${topRight} ${height * 0.22} ${topRight} ${top}`,
  ].join(" ");
  return { path, strokeWidth };
}

export default function PortfolioScribble({ className, effect, sequenceIndex = 0, onEraseComplete, pagePreset, children }: {
  className?: string;
  effect?: "erase" | "draw";
  sequenceIndex?: number;
  onEraseComplete?: () => void;
  pagePreset?: PageScratchPreset;
  children: ReactNode;
}) {
  const id = useId();
  const maskId = pagePreset ? `portfolio-page-${pagePreset}` : id;
  const surface = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number }>();
  const [pageFinished, setPageFinished] = useState(false);
  const preset = pagePreset ? pageScratchPresets[pagePreset] : undefined;
  const totalDuration = preset?.duration ?? duration;
  const delay = sequenceIndex * (totalDuration + pause);
  const activeEffect = preset && pageFinished ? undefined : effect;

  useLayoutEffect(() => {
    const element = surface.current;
    if (!activeEffect || !element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    function measure(target: Element) {
      const { width, height } = target.getBoundingClientRect();
      setSize((previous) => previous?.width === width && previous.height === height ? previous : { width, height });
    }

    measure(element);
    const resize = new ResizeObserver(() => measure(element));
    resize.observe(element);
    return () => resize.disconnect();
  }, [activeEffect]);

  useEffect(() => {
    if (effect !== "erase" || !onEraseComplete) return;
    const timer = window.setTimeout(onEraseComplete, delay + totalDuration + 25);
    return () => window.clearTimeout(timer);
  }, [delay, effect, onEraseComplete, totalDuration]);

  const maskBounds = activeEffect && size && {
    x: -padding,
    y: -padding,
    width: size.width + padding * 2,
    height: size.height + padding * 2,
  };
  const pageStroke = maskBounds && size && preset && "weight" in preset ? fullPageStroke(size.width, size.height, preset) : undefined;
  const homepagePreset = preset && "spacingScale" in preset ? preset : undefined;
  const homepageStrokes = maskBounds && size && homepagePreset ? homepagePageStrokes(size.width, size.height, homepagePreset) : undefined;
  const roughEdgeId = `${maskId}-rough-edge`;
  const erase = activeEffect === "erase";

  return (
    <div
      className={className ? `${styles.scribble} ${className}` : styles.scribble}
      data-effect={activeEffect}
      data-ready={Boolean(maskBounds)}
      data-page-scratch={pagePreset}
    >
      <div
        ref={surface}
        className={styles.surface}
        style={maskBounds ? { "--scribble-mask": `url("#${maskId}")` } as CSSProperties : undefined}
      >
        {children}
      </div>
      {maskBounds && size && (
        <svg className={styles.geometry} aria-hidden="true" focusable="false">
          <defs>
            {homepageStrokes && (
              <filter
                id={roughEdgeId}
                filterUnits="userSpaceOnUse"
                x={-edgeAllowance}
                y={-edgeAllowance}
                width={size.width + 2 * edgeAllowance}
                height={size.height + 2 * edgeAllowance}
                colorInterpolationFilters="sRGB"
              >
                <feTurbulence type="fractalNoise" baseFrequency="0.076 0.094" numOctaves="2" seed="19" result="edgeGrain" />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="edgeGrain"
                  scale={Math.min(8, Math.max(4, size.width * 0.012))}
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
                <feGaussianBlur stdDeviation={size.width <= 440 ? 0.45 : 0.65} />
              </filter>
            )}
            <mask id={maskId} maskUnits="userSpaceOnUse" {...maskBounds}>
              <rect {...maskBounds} fill={erase ? "white" : "black"} />
              {pageStroke ? (
                <path
                  data-page-stroke
                  className={`${styles.pass} ${styles.pageStroke}`}
                  d={pageStroke.path}
                  pathLength="1"
                  stroke={erase ? "black" : "white"}
                  strokeWidth={pageStroke.strokeWidth}
                  style={{ "--pass-duration": `${totalDuration}ms`, "--pass-delay": `${delay}ms` } as CSSProperties}
                  onAnimationEnd={() => setPageFinished(true)}
                />
              ) : homepageStrokes ? (
                <g filter={`url(#${roughEdgeId})`}>
                  {homepageStrokes.map(({ path, strokeWidth, start, end }, index) => (
                    <path
                      key={index}
                      data-page-stroke
                      data-scratch-pass={index}
                      data-scratch-reverse={homepagePreset?.reverse || undefined}
                      className={`${styles.pass} ${styles.homepagePageStroke}`}
                      d={path}
                      pathLength="1"
                      stroke={erase ? "black" : "white"}
                      strokeWidth={strokeWidth}
                      style={{
                        "--pass-duration": `${Math.round(totalDuration * end) - Math.round(totalDuration * start)}ms`,
                        "--pass-delay": `${delay + Math.round(totalDuration * start)}ms`,
                      } as CSSProperties}
                      onAnimationEnd={index === homepageStrokes.length - 1 ? () => setPageFinished(true) : undefined}
                    />
                  ))}
                </g>
              ) : passes.map(({ spacing, slant, width, start, end }) => (
                <path
                  key={spacing}
                  className={styles.pass}
                  d={scribble(size.width, size.height, spacing, slant)}
                  pathLength="1"
                  stroke={erase ? "black" : "white"}
                  strokeWidth={width}
                  style={{
                    "--pass-duration": `${Math.round(totalDuration * (end - start))}ms`,
                    "--pass-delay": `${delay + Math.round(totalDuration * start)}ms`,
                  } as CSSProperties}
                />
              ))}
            </mask>
          </defs>
        </svg>
      )}
    </div>
  );
}
