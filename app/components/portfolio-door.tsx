"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { fallenSlab, woodlandDoor, type DoorDesign } from "./portfolio-door-designs";
import { isolateDoorInk, prepareDoorArtwork } from "./portfolio-door-art";
import PortfolioLogic from "./portfolio-logic";
import type { SketchStyle } from "./portfolio-slab-strokes";
import styles from "./portfolio-door.module.css";

function ease(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export default function PortfolioDoor({ active, preview, design, sketch, className, children, finish, cancel }: {
  active: boolean;
  preview: boolean;
  design: DoorDesign;
  sketch: SketchStyle;
  className: string;
  children: ReactNode;
  finish: () => void;
  cancel: () => void;
}) {
  const id = useId();
  const heading = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const destination = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const aperture = useRef<SVGPathElement>(null);
  const outline = useRef<SVGPathElement>(null);
  const opening = useRef<SVGPathElement>(null);
  const drawing = useRef<HTMLCanvasElement>(null);
  const drawn = useRef({ design, sketch, time: 0 });
  const [source, setSource] = useState<HTMLCanvasElement | null>();
  const spec = design === "woodland" ? woodlandDoor : fallenSlab;

  useEffect(() => {
    if (design !== "fallen-slab" || source !== undefined) return;
    const image = new window.Image();
    let cancelled = false;
    image.onload = () => {
      if (cancelled) return;
      setSource(isolateDoorInk(image));
    };
    image.onerror = () => {
      if (!cancelled) setSource(null);
    };
    image.src = "/door-drawings/fallen-slab-hd.png";
    return () => { cancelled = true; };
  }, [design, source]);

  useLayoutEffect(() => {
    const title = heading.current;
    const root = overlay.current;
    const page = destination.current;
    const inside = content.current;
    const clip = aperture.current;
    const shape = outline.current;
    const frameOpening = opening.current;
    const canvas = drawing.current;
    const context = canvas?.getContext("2d");
    if (!title || !root || !clip || !shape || !frameOpening || !canvas || !context) return;

    const startInk = drawn.current.design === design && drawn.current.sketch === sketch ? drawn.current.time : 0;
    if ((!active && !preview && startInk === 0) || (design === "fallen-slab" && source === undefined)) {
      root.style.visibility = "hidden";
      root.dataset.phase = "idle";
      return;
    }

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const bounds = title.getBoundingClientRect();
    let { innerWidth: width, innerHeight: height } = window;
    const prepare = () => prepareDoorArtwork({
      ink: source, variant: design, style: sketch, title: title.getBoundingClientRect(), width, height, outline: shape, opening: frameOpening,
    });
    let artwork = prepare();
    if (!artwork) {
      if (active) finish();
      return;
    }

    const start = performance.now();
    const drawTime = artwork.duration;
    const targetInk = active || preview ? drawTime : 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = active ? 1.65 : preview ? 1 : 5.5;
    const remaining = reduced ? 0 : Math.abs(targetInk - startInk) / speed;
    const swingStart = remaining + 45;
    let animation = 0;
    let finished = false;
    drawn.current = { design, sketch, time: startInk };

    function sizeCanvas() {
      if (!canvas || !context || !clip || !artwork) return;
      canvas.width = Math.ceil(width * ratio);
      canvas.height = Math.ceil(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      clip.setAttribute("d", artwork.openingPath);
    }
    sizeCanvas();

    const arrive = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(animation);
      title.style.opacity = "0";
      canvas.style.opacity = "0";
      inside?.style.removeProperty("transform");
      page?.style.setProperty("clip-path", "none");
      page?.style.setProperty("opacity", "1");
      finish();
    };

    const draw = (now: number) => {
      if (!artwork) return;
      const { x, y, artWidth, artHeight, centerX, centerY, hinge } = artwork;
      const elapsed = now - start;
      const inkTime = elapsed >= remaining ? targetInk : startInk + Math.sign(targetInk - startInk) * elapsed * speed;
      drawn.current.time = inkTime;
      const sinceSwing = active ? elapsed - swingStart : -1;
      const swing = ease(sinceSwing / 460);
      const handoff = ease((sinceSwing - 525) / 345);
      root.style.visibility = active || inkTime > 0 ? "visible" : "hidden";
      context.clearRect(0, 0, width, height);
      context.save();
      context.translate(x, y);

      if (swing === 0) {
        artwork.paintSketch(context, inkTime);
      } else {
        const turn = swing * 1.47;
        const shear = -0.15 * Math.sin(turn);
        const compression = Math.cos(turn);
        context.drawImage(artwork.frame, 0, 0, artWidth, artHeight);
        context.save();
        context.clip(artwork.aperture);
        context.translate(hinge, 0);
        context.transform(compression, shear, 0, 1, 0, 0);
        context.translate(-hinge, 0);
        context.drawImage(artwork.leaf, 0, 0, artWidth, artHeight);
        context.restore();

        const swingOrigin = x + hinge - bounds.left;
        title.style.transformOrigin = `${swingOrigin}px ${y - bounds.top}px`;
        title.style.transform = `matrix(${compression},${shear},0,1,0,0)`;
      }
      context.restore();

      title.style.opacity = String(1 - ease((sinceSwing - 75) / 390));
      canvas.style.opacity = String(1 - handoff);
      const endScale = Math.max(width / Math.max(bounds.width, 130), height / (artHeight * 0.4)) * 1.7;
      const reach = 1 + (endScale - 1) * handoff;
      clip.setAttribute("transform", `translate(${centerX} ${centerY}) scale(${reach}) translate(${x - centerX} ${y - centerY})`);
      page?.style.setProperty("opacity", String(ease(sinceSwing / 130)));
      inside?.style.setProperty("transform", `translateY(${Math.max(0, centerY - 138) * (1 - handoff)}px) scale(${0.62 + 0.38 * handoff})`);
      root.dataset.phase = active ? (sinceSwing < 0 ? "drawing" : sinceSwing < 460 ? "opening" : "arriving")
        : inkTime === 0 ? "idle" : preview ? (inkTime === drawTime ? "ready" : "preview") : "retracting";

      if (active && sinceSwing >= 870) arrive();
      else if (active || elapsed < remaining) animation = requestAnimationFrame(draw);
    };

    const onResize = () => {
      if (window.innerWidth === width && window.innerHeight === height) return;
      if (active) {
        arrive();
        return;
      }
      ({ innerWidth: width, innerHeight: height } = window);
      artwork = prepare();
      sizeCanvas();
      cancelAnimationFrame(animation);
      draw(performance.now());
    };
    const onKey = (event: KeyboardEvent) => {
      if (active && event.key === "Escape" && !finished) cancel();
    };

    draw(start);
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(animation);
      title.style.removeProperty("transform-origin");
      title.style.removeProperty("transform");
      title.style.removeProperty("opacity");
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [active, preview, design, sketch, source, finish, cancel]);

  return (
    <>
      <div ref={heading} className={className}>{children}</div>
      <div ref={overlay} className={styles.overlay} data-door={design} data-sketch={sketch} data-committed={active} aria-hidden="true">
        {active && (
          <div ref={destination} className={styles.destination} style={{ clipPath: `url(#${id}-aperture)` }} inert>
            <div ref={content} className={styles.inside}><PortfolioLogic /></div>
          </div>
        )}
        <svg className={styles.geometry} aria-hidden="true" focusable="false">
          <defs>
            <path ref={outline} d={spec.outline} />
            <path ref={opening} d={spec.opening} />
            <clipPath id={`${id}-aperture`}><path ref={aperture} /></clipPath>
          </defs>
        </svg>
        <canvas ref={drawing} className={styles.doorDrawing} />
      </div>
    </>
  );
}
