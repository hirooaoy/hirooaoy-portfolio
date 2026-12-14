"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import litGrass from "../../public/portfolio-grass-sunlit.webp";
import originalGrass from "../../public/portfolio-grass-neutral.webp";
import { grassCatShadows, type GrassCatShadow } from "./portfolio-grass-cat-shadow";
import { playGrassDrift } from "./portfolio-grass-drift";
import type { GrassInteraction } from "./portfolio-grass-interaction";
import styles from "./portfolio-grass.module.css";

export const grassShadowVariants = [
  {
    id: "canopy-drift", label: "Canopy drift", frequency: [2.9, 3.4], seed: 31,
    threshold: 0.405, contrast: 6.8, softness: 0.014, duration: "23s",
    x: [0, 0.018, 0.009, -0.014, 0], y: [0.005, -0.007, -0.002, 0.013, 0.005],
    opacity: [0.78, 0.8, 0.79, 0.77, 0.78],
  },
  {
    id: "leaf-clusters", label: "Leaf clusters", frequency: [8.1, 9.2], seed: 15,
    threshold: 0.43, contrast: 8.8, softness: 0.006, duration: "19s",
    x: [0.004, -0.009, -0.002, 0.011, 0.004], y: [0, 0.004, 0.015, -0.004, 0],
    opacity: [0.67, 0.7, 0.68, 0.66, 0.67],
  },
  {
    id: "branch-sway", label: "Branch sway", frequency: [2.0, 4.7], seed: 27,
    threshold: 0.42, contrast: 7.2, softness: 0.009, duration: "24s",
    x: [-0.009, 0.01, 0.025, 0.004, -0.009], y: [-0.008, 0.008, 0.023, 0.004, -0.008],
    opacity: [0.67, 0.71, 0.72, 0.69, 0.67],
  },
  {
    id: "passing-shade", label: "Passing shade", frequency: [1.45, 1.9], seed: 37,
    threshold: 0.41, contrast: 5.4, softness: 0.035, duration: "27s",
    x: [-0.035, -0.011, 0.032, 0.046, -0.035], y: [0.012, 0, -0.024, -0.004, 0.012],
    opacity: [0.59, 0.63, 0.65, 0.61, 0.59],
  },
  {
    id: "sunbreaks", label: "Sunbreaks", frequency: [4.3, 5.6], seed: 5,
    threshold: 0.375, contrast: 8.4, softness: 0.01, duration: "22s",
    x: [0.004, 0.016, -0.005, -0.014, 0.004], y: [-0.01, 0.005, 0.017, 0.004, -0.01],
    opacity: [0.78, 0.73, 0.76, 0.8, 0.78],
  },
] as const;

export type GrassShadowVariant = typeof grassShadowVariants[number]["id"];

const loop = {
  begin: "indefinite",
  calcMode: "spline",
  keyTimes: "0;0.25;0.5;0.75;1",
  keySplines: Array(4).fill("0.42 0 0.58 1").join(";"),
  repeatCount: "indefinite",
};

function ShadeLift({ id, amount }: { id: string; amount: number }) {
  const strength = amount * 1.65;
  return (
    <filter id={id} colorInterpolationFilters="sRGB">
      <feColorMatrix
        in="SourceGraphic"
        type="matrix"
        values={`0 0 0 0 0.14  0 0 0 0 0.37  0 0 0 0 0.09  0 ${-strength} 0 0 ${0.66 * strength}`}
        result="shade-light"
      />
      <feBlend in="SourceGraphic" in2="shade-light" mode="screen" />
      <feComposite in2="SourceGraphic" operator="atop" />
    </filter>
  );
}

export default function PortfolioGrass({ variant = "canopy-drift", eager = false, shadeLift = 0, catShadow, wind = false, interaction, clickInteraction }: {
  variant?: GrassShadowVariant | "original";
  eager?: boolean;
  shadeLift?: number;
  catShadow?: GrassCatShadow;
  wind?: boolean;
  interaction?: GrassInteraction;
  clickInteraction?: GrassInteraction;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const filterSvg = useRef<SVGSVGElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const catRef = useRef<SVGGElement>(null);
  const [width, setWidth] = useState(256);
  const original = variant === "original";
  const interactive = original && interaction !== undefined;
  const cat = original ? grassCatShadows.find(({ id }) => id === catShadow) : undefined;
  const grassArtwork = original ? originalGrass : litGrass;
  const shadow = grassShadowVariants.find(({ id }) => id === variant) ?? grassShadowVariants[0];
  const filterId = `${id}-${variant}`;
  const paddingX = Math.max(...shadow.x.map(Math.abs)) + shadow.softness * 3;
  const paddingY = Math.max(...shadow.y.map(Math.abs)) + shadow.softness * 3;
  const height = width * grassArtwork.height / grassArtwork.width;
  const [frequencyX, frequencyY] = shadow.frequency;
  const compact = Math.min(1, Math.max(0, (380 - width) / 160));
  const threshold = shadow.threshold + compact * 0.071;

  useEffect(() => {
    const element = root.current;
    if (!element || original) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(1, entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [original]);

  useEffect(() => {
    if (!original || !root.current || !imageRef.current || !canvasRef.current) return;
    return playGrassDrift(canvasRef.current, imageRef.current, root.current, shadeLift, catRef.current, wind, interactive);
  }, [original, shadeLift, catShadow, wind, interactive]);

  useEffect(() => {
    const element = root.current;
    const svg = filterSvg.current;
    if (!element || !svg || original) return;

    let inView = true;
    let started = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPlayback = () => {
      if (document.hidden || reducedMotion.matches || !inView) {
        svg.pauseAnimations();
        return;
      }
      svg.unpauseAnimations();
      if (!started) {
        svg.querySelectorAll<SVGAnimationElement>("animate").forEach((animation) => animation.beginElement());
        started = true;
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });

    observer.observe(element);
    reducedMotion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    syncPlayback();

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [original, variant]);

  return (
    <div
      ref={root}
      className={original ? `${styles.grass} ${styles.original}` : styles.grass}
      data-grass-interaction={interactive ? interaction : undefined}
      data-grass-click-interaction={interactive ? clickInteraction : undefined}
      style={!original || shadeLift > 0 ? { "--grass-shadow": `url("#${filterId}")` } as CSSProperties : undefined}
    >
      <Image
        ref={imageRef}
        src={grassArtwork}
        alt=""
        unoptimized={original}
        sizes={original ? undefined : "min(16rem, 56vw, 62svh)"}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        draggable={false}
      />
      {original && <canvas ref={canvasRef} className={styles.drift} aria-hidden="true" />}
      {interactive && <button type="button" className={styles.interact} aria-label="Interact with the grass" />}
      {cat && (
        <svg className={styles.catShadow} viewBox="0 0 300 225" aria-hidden="true" focusable="false" data-cat-shadow={cat.id}>
          <defs>
            <linearGradient id={`${id}-cat-tone`} gradientUnits="userSpaceOnUse" x1={cat.fade[0]} y1={cat.fade[1]} x2={cat.fade[2]} y2={cat.fade[3]}>
              <stop stopColor="#193c21" stopOpacity={cat.opacity} />
              <stop offset="58%" stopColor="#193c21" stopOpacity={cat.opacity * 0.94} />
              <stop offset="100%" stopColor="#193c21" stopOpacity="0" />
            </linearGradient>
            <filter id={`${id}-cat-blur`} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation={cat.blur} />
            </filter>
          </defs>
          <g ref={catRef}>
            <path d={cat.path} fill={`url(#${id}-cat-tone)`} filter={`url(#${id}-cat-blur)`} />
          </g>
        </svg>
      )}
      {(!original || shadeLift > 0) && <svg key={variant} ref={filterSvg} className={styles.filter} width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          {original ? <ShadeLift id={filterId} amount={shadeLift} /> : (
            <filter
              id={filterId}
              x={-paddingX} y={-paddingY} width={1 + 2 * paddingX} height={1 + 2 * paddingY}
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence type="fractalNoise" baseFrequency={`${frequencyX / width} ${frequencyY / height}`} numOctaves="3" seed={shadow.seed} />
              <feColorMatrix
                type="matrix"
                values={`0 0 0 0 0.025  0 0 0 0 0.22  0 0 0 0 0.33  ${shadow.contrast} 0 0 0 ${-threshold * shadow.contrast}`}
              />
              <feGaussianBlur stdDeviation={`${shadow.softness * width} ${shadow.softness * height}`} />
              <feOffset dx={shadow.x[0] * width} dy={shadow.y[0] * height}>
                <animate attributeName="dx" values={shadow.x.map((offset) => offset * width).join(";")} dur={shadow.duration} {...loop} />
                <animate attributeName="dy" values={shadow.y.map((offset) => offset * height).join(";")} dur={shadow.duration} {...loop} />
              </feOffset>
              <feComponentTransfer result="moving-shadow">
                <feFuncA type="linear" slope={shadow.opacity[0]}>
                  <animate attributeName="slope" values={shadow.opacity.join(";")} dur={shadow.duration} {...loop} />
                </feFuncA>
              </feComponentTransfer>
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="0.95 0 0 0 0  0 0.98 0 0 0  0 0 0.93 0 0.014  0 0 0 1 0"
                result="grass"
              />
              {/* Keep the grass pixels in place and preserve their alpha at every edge. */}
              <feBlend in="grass" in2="moving-shadow" mode="multiply" result="shaded-grass" />
              <feComposite in="shaded-grass" in2="grass" operator="atop" />
            </filter>
          )}
        </defs>
      </svg>}
    </div>
  );
}
