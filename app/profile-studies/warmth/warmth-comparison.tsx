"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import PortfolioInlineBio from "../../components/portfolio-inline-bio";
import { homeInlineBioTiming } from "../../components/portfolio-inline-bio-timings";
import { homeInlineBioVersion } from "../../components/portfolio-inline-bio-versions";
import { warmthTreatments, type WarmthTreatment } from "../../components/portfolio-inline-bio-warmth";
import comparison from "../profile-comparison.module.css";
import styles from "../transition/intro-comparison.module.css";

export default function WarmthComparison() {
  const [selected, setSelected] = useState<WarmthTreatment>("terracotta");
  const [run, setRun] = useState(0);

  return (
    <main className={comparison.page}>
      <div className={comparison.content}>
        <Link className={comparison.home} href="/about">About</Link>
        <header className={comparison.header}>
          <div>
            <h1>Warmth</h1>
            <p>Choose a treatment to see it in the bio.</p>
          </div>
        </header>
        <div className={styles.controls}>
          <div className={styles.versions} role="group" aria-label="Warmth treatment">
            {(Object.entries(warmthTreatments) as [WarmthTreatment, { name: string }][]).map(([id, option]) => (
              <button
                key={id}
                className={comparison.play}
                type="button"
                aria-pressed={selected === id}
                onClick={() => {
                  setSelected(id);
                  setRun((current) => current + 1);
                }}
              >
                {option.name}
              </button>
            ))}
          </div>
          <button className={styles.reset} type="button" onClick={() => setRun((current) => current + 1)}>Replay</button>
        </div>
        <div className={styles.stage} style={{ "--intro-stage-height": "clamp(15rem, 42svh, 28rem)" } as CSSProperties}>
          <PortfolioInlineBio key={run} version={homeInlineBioVersion} preview timing={homeInlineBioTiming} warmth={selected} />
        </div>
        <p className={styles.description} aria-live="polite">{warmthTreatments[selected].description}</p>
      </div>
    </main>
  );
}
