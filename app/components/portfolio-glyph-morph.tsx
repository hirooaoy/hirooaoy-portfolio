"use client";

import { useEffect, useRef } from "react";
import { glyphSpring, outlinePath, type WordOutlines } from "./portfolio-glyphs";
import styles from "./portfolio-headline.module.css";

type GlyphMotion = { value: number; velocity: number };

export default function PortfolioGlyphMorph({ active, outlines }: { active: boolean; outlines: WordOutlines }) {
  const svg = useRef<SVGSVGElement>(null);
  const motion = useRef<GlyphMotion[]>(outlines.glyphs.map(() => ({ value: 0, velocity: 0 })));
  const width = outlines.width + 400;

  useEffect(() => {
    const layer = svg.current;
    if (!layer) return;

    const target = active ? 1 : 0;
    const start = [...motion.current];
    const paths = layer.querySelectorAll("path");
    const staggerEntry = active && start.every(({ value, velocity }) => value === 0 && velocity === 0);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (start.every(({ value, velocity }) => value === target && velocity === 0)) return;

    function draw(index: number, value: number, velocity: number) {
      const glyph = outlines.glyphs[index];
      const swing = glyph.fixedInkBounds ? 0 : Math.sin(Math.PI * value);
      const turn = swing * outlines.turn * (index % 2 === 0 ? -1 : 1);
      const lift = -swing * outlines.lift;
      const [x, y] = glyph.center;
      paths[index].setAttribute("d", outlinePath(glyph, value, outlines.fixedInkBounds));
      paths[index].setAttribute("transform", `translate(0 ${lift.toFixed(2)}) rotate(${turn.toFixed(2)} ${x} ${y})`);
      motion.current[index] = { value, velocity };
    }

    if (reducedMotion) {
      start.forEach((_, index) => draw(index, target, 0));
      return;
    }

    const beganAt = performance.now();
    const response = active ? 23 : 25;
    let frame: number;

    function tick(now: number) {
      let done = true;
      start.forEach(({ value, velocity }, index) => {
        if (value === target && velocity === 0) return;

        const delay = staggerEntry ? index * 15 : 0;
        const seconds = Math.max(0, (now - beganAt - delay) / 1000);

        const { position, speed } = glyphSpring(value, velocity, target, seconds, response);
        const settled = Math.abs(position - target) < 0.002 && Math.abs(speed) < 0.035;
        const clamped = Math.min(1, Math.max(0, position));

        if (seconds > 0) draw(index, settled ? target : clamped, settled || clamped !== position ? 0 : speed);
        done = done && settled;
      });

      if (!done) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, outlines]);

  return (
    <span aria-hidden="true" className={styles.baseline}>
      <svg
        ref={svg}
        className={styles.glyphs}
        width={`${width / 1000}em`}
        height="1.3em"
        viewBox={`-200 -1000 ${width} 1300`}
        fill="currentColor"
        fillRule={outlines.fillRule ?? "evenodd"}
        focusable="false"
      >
        {outlines.glyphs.map((glyph, index) => <path key={index} d={outlinePath(glyph, 0)} />)}
      </svg>
    </span>
  );
}
