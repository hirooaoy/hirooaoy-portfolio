"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import PortfolioHome from "../components/portfolio-home";
import { getFollowingStudy, replayFollowingSample, softRingStudies, trailingStudies } from "../components/tap-cursor/following-cursor";
import TapCursor, { CursorGlyph, type CursorVariant } from "../components/tap-cursor/tap-cursor";
import styles from "./cursor-studies.module.css";

const firstStudies = [
  { id: "soft-ring", name: "Soft ring" },
  { id: "ink-dot", name: "Ink dot" },
  { id: "reticle", name: "Reticle" },
  { id: "soft-square", name: "Soft square" },
  { id: "crosshair", name: "Crosshair" },
] satisfies { id: CursorVariant; name: string }[];

const circularStudies = [
  { id: "ink-loop", name: "Ink loop", detail: "A tilted line with the weight of a pen stroke." },
  { id: "orbit", name: "Orbit", detail: "A tiny satellite sweeps around the rim over Logic." },
  { id: "aperture", name: "Aperture", detail: "Four fine arcs turn inward like a shutter on press." },
  { id: "echo", name: "Echo", detail: "Two thin ripples spread from the point you click." },
  { id: "margin-note", name: "Margin note", detail: "Hover Logic to see a small Open cue above the link." },
] satisfies { id: CursorVariant; name: string; detail: string }[];

const comparisons = [
  { id: "soft-ring", name: "Soft ring" },
  { id: "reticle", name: "Reticle" },
] satisfies { id: CursorVariant; name: string }[];

const followVariants = (Object.keys(trailingStudies) as (keyof typeof trailingStudies)[]).map((id) => ({ id, ...trailingStudies[id] }));
const softRingVariants = (Object.keys(softRingStudies) as (keyof typeof softRingStudies)[]).map((id) => ({ id, ...softRingStudies[id] }));
const rounds = {
  "1": { title: "Tap cursor", instruction: "Pick a style, then try it in the preview.", variants: firstStudies },
  "2": { title: "Circular cursors", instruction: "Pick a ring. Hover Logic or click the paper to see it in motion.", variants: circularStudies },
  "3": { title: "Trailing rings", instruction: "Sweep across the paper, change direction, then pause to see the ring catch up.", variants: followVariants },
  "4": { title: "Soft ring variations", instruction: "Pick a style and try it on the page below.", variants: softRingVariants },
};

const roundLinks = {
  "1": [{ round: "2", label: "Second round" }, { round: "3", label: "Trailing rings" }],
  "2": [{ round: "1", label: "First round" }, { round: "3", label: "Trailing rings" }],
  "3": [{ round: "2", label: "Earlier studies" }, { round: "4", label: "Soft ring variations" }],
  "4": [{ round: "3", label: "Earlier studies" }],
} as const;

export default function CursorStudies({ round }: { round: keyof typeof rounds }) {
  const { title, instruction, variants } = rounds[round];
  const [variant, setVariant] = useState<CursorVariant>(variants[0].id);
  const choices = useRef<HTMLDivElement>(null);
  const activeStudy = getFollowingStudy(variant) ?? circularStudies.find(({ id }) => id === variant);

  function replayMotion() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const sample of choices.current?.querySelectorAll<HTMLElement>("[data-motion-sample]") ?? []) {
      const study = getFollowingStudy(sample.dataset.motionSample ?? "");
      if (study) replayFollowingSample(sample, study);
    }
  }

  return (
    <div className={styles.study} data-cursor-studies>
      <header className={styles.header}>
        <div>
          <h1>{title}</h1>
          <p>{instruction}</p>
        </div>
        <nav className={styles.rounds} aria-label="Cursor study rounds">
          {round === "4" && <Link className={styles.roundLink} href="/cursor-studies/hover">Hover states</Link>}
          {roundLinks[round].map(({ round: target, label }) => (
            <Link key={target} className={styles.roundLink} href={target === "4" ? "/cursor-studies" : `/cursor-studies?round=${target}`}>
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <div ref={choices} className={styles.choices} role="group" aria-label="Cursor style">
        {variants.map((study, index) => (
          <button
            key={study.id}
            type="button"
            className={styles.choice}
            aria-pressed={variant === study.id}
            onClick={() => setVariant(study.id)}
          >
            <span className={styles.samples} aria-hidden="true">
              <span className={styles.swatch}><CursorGlyph variant={study.id} /></span>
              <span className={styles.swatch}><CursorGlyph variant={study.id} darkSurface /></span>
            </span>
            <span className={styles.label}>
              <span className={styles.index}>{index + 1}</span>
              <span>{study.name}{"motion" in study && <small>{study.motion}</small>}</span>
            </span>
          </button>
        ))}
      </div>

      {(round === "3" || round === "4") && <button type="button" className={styles.replay} onClick={replayMotion}>Replay motion</button>}

      {round === "2" && (
        <div className={styles.comparisons} role="group" aria-label="Earlier favorites">
          <span>Compare with</span>
          {comparisons.map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={variant === id} onClick={() => setVariant(id)}>
              {name}
            </button>
          ))}
        </div>
      )}

      <section className={styles.preview} data-cursor-preview aria-label="Live cursor preview">
        <div className={styles.previewLabel}>
          <span>Live preview</span>
          {activeStudy && <p>{activeStudy.detail}</p>}
        </div>
        <PortfolioHome />
        <TapCursor variant={variant} />
      </section>
    </div>
  );
}
