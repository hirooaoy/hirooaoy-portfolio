"use client";

import Link from "next/link";
import { useState } from "react";
import PortfolioHome from "../../components/portfolio-home";
import { defaultDownwardVersion } from "../../components/portfolio-intro-letter-play";
import { allCues, hoverCues, rippleCues, slowRippleCues, savePortfolioHoverCue, usePortfolioHoverCue, type CursorHoverCue } from "../../components/tap-cursor/hover-cues";
import TapCursor, { CursorGlyph, CursorHoverSample } from "../../components/tap-cursor/tap-cursor";
import layout from "../cursor-studies.module.css";
import styles from "./hover-studies.module.css";

export default function HoverStudies({ study = "hover" }: { study?: "hover" | "ripples" | "slow" }) {
  const savedCue = usePortfolioHoverCue();
  const [selection, setSelection] = useState<CursorHoverCue>();
  const [dark, setDark] = useState(false);
  const ripples = study !== "hover";
  const options = study === "slow" ? slowRippleCues : ripples ? rippleCues : hoverCues;
  const cue = selection ?? (options.some(({ id }) => id === savedCue) ? savedCue : options[0].id);
  const active = options.find(({ id }) => id === cue);
  const savedName = allCues.find(({ id }) => id === savedCue)?.name;

  return (
    <div className={layout.study} data-cursor-studies>
      <header className={layout.header}>
        <div>
          <h1>{study === "slow" ? "Slow ripple variations" : ripples ? "Cursor hover ripples" : "Clickable hover states"}</h1>
          <p>{ripples ? "Pick a version, then try “I,” “logic,” or the project cards under “design.”" : "Pick a version, then hover “logic” or the background toggle below."}</p>
        </div>
        <nav className={styles.links} aria-label="Cursor studies">
          <Link className={layout.roundLink} href="/cursor-studies">Cursor studies</Link>
          <Link className={layout.roundLink} href={study === "ripples" ? "/cursor-studies/hover" : "/cursor-studies/hover/ripples"}>
            {study === "ripples" ? "Earlier hover versions" : "Ripple versions"}
          </Link>
          {study === "ripples" && <Link className={layout.roundLink} href="/cursor-studies/hover/ripples/slow">Slow ripple variations</Link>}
        </nav>
      </header>

      <div className={layout.choices} role="group" aria-label="Clickable hover cue">
        {options.map(({ id, name }) => (
          <button key={id} type="button" className={layout.choice} aria-pressed={cue === id} onClick={() => setSelection(id)}>
            <span className={`${layout.samples} ${styles.samples}`} aria-hidden="true">
              <span className={styles.restSample}>
                <CursorGlyph variant="soft-slate" />
                <small>Rest</small>
              </span>
              <span className={styles.activeSample}>
                <CursorHoverSample cue={id} />
                <small>Hover</small>
              </span>
            </span>
            <span className={layout.label}>{name}</span>
          </button>
        ))}
      </div>

      <div className={styles.apply}>
        <button type="button" disabled={cue === savedCue} onClick={() => savePortfolioHoverCue(cue)}>Use on portfolio</button>
        <span aria-live="polite">In use: {savedName}</span>
        <Link className={layout.roundLink} href="/">Open portfolio</Link>
      </div>

      <section className={`${layout.preview} ${styles.stage}`} data-cursor-preview data-dark={dark || undefined} aria-label="Live hover preview">
        <div className={`${layout.previewLabel} ${styles.status}`}>
          <span>Live preview</span>
          <p>{active?.detail}</p>
        </div>
        <PortfolioHome
          projects={ripples ? { variant: "fan" } : undefined}
          introVersion={ripples ? defaultDownwardVersion : undefined}
        />
        <button type="button" className={styles.theme} aria-pressed={dark} onClick={() => setDark(!dark)}>
          Dark background
        </button>
        <TapCursor variant="soft-slate" hoverCue={cue} />
      </section>
    </div>
  );
}
