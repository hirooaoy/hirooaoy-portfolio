"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./page-entrance.module.css";

export type PageEntranceVariant = "scribble" | "center-out" | "top-down" | "crosshatch" | "soft-stroke";

export const pageEntranceDurations = {
  scribble: 820,
  "center-out": 870,
  "top-down": 960,
  crosshatch: 1010,
  "soft-stroke": 790,
} satisfies Record<PageEntranceVariant, number>;

type Bounds = { width: number; height: number; viewportHeight: number };
type Plot = (along: number, across: number) => [number, number];
type Pass = { path: string; width: number; start: number; end: number };

const upright: Plot = (x, y) => [x, y];
const sideways: Plot = (y, x) => [x, y];
const pair = ([x, y]: [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function strokes(length: number, span: number, spacing: number, slant: number, plot: Plot) {
  const overrun = Math.max(16, spacing * 0.75);
  let path = `M ${pair(plot(-spacing * 1.5, span + overrun))}`;
  const count = Math.ceil(length / spacing) + 5;

  for (let index = 0; index < count; index++) {
    const up = index % 2 === 0;
    const along = (index - 0.5) * spacing + (up ? slant : -slant);
    const across = up ? -overrun : span + overrun;
    const bend = Math.sin(index * 1.7) * spacing * 0.14;
    path += ` Q ${pair(plot(along - spacing / 3 + bend, span * 0.53))} ${pair(plot(along, across + bend))}`;
  }

  return path;
}

function drawing(variant: Exclude<PageEntranceVariant, "soft-stroke">, { width, height, viewportHeight }: Bounds): Pass[] {
  const columns = Math.max(23, width * 0.064);
  const rows = Math.max(34, viewportHeight * 0.095);

  function twoPasses(length: number, span: number, spacing: number, plot: Plot, offset = 0): Pass[] {
    return [
      { path: strokes(length, span, spacing, spacing * 0.26, plot), width: spacing * 0.61, start: offset, end: 0.75 + offset },
      { path: strokes(length, span, spacing * 0.53, 0, plot), width: spacing * 1.15, start: 0.21 + offset, end: 0.94 + offset },
    ];
  }

  if (variant === "center-out") {
    const center = width * 0.55;
    return [
      ...twoPasses(center, height, columns * 0.78, (x, y) => [center - x, y]),
      ...twoPasses(width - center, height, columns * 0.78, (x, y) => [center + x, y], 0.025),
    ];
  }

  if (variant === "top-down") {
    return twoPasses(height, width, rows, sideways);
  }

  if (variant === "crosshatch") {
    const lean = width * 0.76;
    const fall = viewportHeight * 0.62;
    return [
      {
        path: strokes(width + lean, height, columns * 1.12, columns * 0.12, (x, y) => [x - y / height * lean, y]),
        width: columns * 0.86,
        start: 0,
        end: 0.79,
      },
      {
        path: strokes(height + fall, width, rows * 0.67, 0, (y, x) => [x, y - x / width * fall]),
        width: rows * 1.48,
        start: 0.25,
        end: 0.97,
      },
    ];
  }

  return twoPasses(width, height, columns, upright);
}

function softBoundary({ width, height, viewportHeight }: Bounds, offset: number) {
  const feather = Math.min(43, Math.max(16, width * 0.037));
  const edge = (y: number) =>
    (y / height - 0.5) * feather * 1.8
    + Math.sin(y / viewportHeight * 9) * feather * 0.26
    + Math.sin(y / viewportHeight * 21 + 1.6) * feather * 0.09
    + offset * feather;
  const left = -width - feather * 6;
  const bottom = height + 12;
  const segment = Math.max(24, viewportHeight * 0.07);
  let path = `M ${left} -12 L ${edge(-12)} -12`;

  for (let y = -12; y < bottom; y += segment) {
    const next = Math.min(bottom, y + segment);
    const middle = (y + next) / 2;
    path += ` Q ${pair([edge(middle), middle])} ${pair([edge(next), next])}`;
  }

  return `${path} L ${left} ${bottom} Z`;
}

export default function PageEntrance({ variant, play, children }: {
  variant: PageEntranceVariant;
  play: boolean;
  children: ReactNode;
}) {
  const maskId = `about-entrance-mask-${variant}`;
  const surface = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState<Bounds>();
  const [finished, setFinished] = useState(false);
  const running = play && !finished;
  const isSoft = variant === "soft-stroke";
  const duration = pageEntranceDurations[variant];

  useLayoutEffect(() => {
    const element = surface.current;
    if (!running || !element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = element;

    function measure() {
      const rect = target.getBoundingClientRect();
      const width = Math.ceil(rect.width);
      const height = Math.ceil(rect.height);
      if (!width || !height) return;
      const viewportHeight = Math.max(1, Math.min(height, window.innerHeight));
      setBounds((previous) => previous?.width === width && previous.height === height && previous.viewportHeight === viewportHeight
        ? previous : { width, height, viewportHeight });
    }

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [running]);

  const active = running && bounds;
  const stylesFor = active ? { "--page-entrance-mask": `url("#${maskId}")` } as CSSProperties : undefined;

  return (
    <div className={styles.entrance} data-running={running} data-ready={Boolean(bounds)} data-page-entrance={variant}>
      <div ref={surface} className={styles.surface} style={stylesFor}>
        {children}
      </div>
      {active && (
        <svg className={styles.geometry} aria-hidden="true" focusable="false">
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={active.width} height={active.height}>
              {isSoft ? (
                <g className={styles.sweep} style={{
                  "--sweep-start": "-90px",
                  "--sweep-end": `${active.width + 90}px`,
                  "--sweep-duration": `${duration * 0.96}ms`,
                } as CSSProperties}>
                  {[[1, 0.12], [0.67, 0.22], [0.34, 0.48], [0, 1]].map(([offset, opacity]) => (
                    <path key={offset} fill="white" opacity={opacity} d={softBoundary(active, offset)} />
                  ))}
                </g>
              ) : drawing(variant, active).map(({ path, width, start, end }, index) => (
                <path
                  className={styles.pass}
                  key={index}
                  d={path}
                  pathLength="1"
                  stroke="white"
                  strokeWidth={width}
                  style={{
                    "--pass-delay": `${Math.round(duration * start)}ms`,
                    "--pass-duration": `${Math.round(duration * (end - start))}ms`,
                  } as CSSProperties}
                />
              ))}
              <rect
                className={styles.finish}
                width={active.width}
                height={active.height}
                fill="white"
                style={{ "--finish-delay": `${duration - 115}ms` } as CSSProperties}
                onAnimationEnd={() => setFinished(true)}
              />
            </mask>
          </defs>
        </svg>
      )}
    </div>
  );
}
