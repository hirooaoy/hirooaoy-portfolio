"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { IntroBack } from "../../../../components/portfolio-intro";
import { introGreeting, introTitle } from "../../../../components/portfolio-intro-motion";
import intro from "../../../../components/portfolio-intro.module.css";
import comparison from "../../../profile-comparison.module.css";
import shared from "../../intro-comparison.module.css";
import styles from "./reorder-comparison.module.css";
import { playReorder, reorderIdeas, startingLetters, type ReorderIdea } from "./reorder-motion";

const options = Object.keys(reorderIdeas) as ReorderIdea[];

function ReorderPreview({ idea, playing }: { idea: ReorderIdea; playing: boolean }) {
  const canvas = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    if (!playing || !canvas.current || !title.current) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || typeof Element.prototype.animate !== "function") {
      const frame = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(frame);
    }

    const stage = canvas.current;
    const width = stage.clientWidth;
    const playback = playReorder(stage, title.current, idea);
    const reveal = () => setDone(true);
    const adjust = () => {
      if (motion.matches || width !== stage.clientWidth) {
        playback.animations.forEach((animation) => animation.finish());
      }
    };

    void playback.finished.then(reveal, () => {});
    window.addEventListener("resize", adjust);
    motion.addEventListener("change", adjust);
    return () => {
      window.removeEventListener("resize", adjust);
      motion.removeEventListener("change", adjust);
      playback.animations.forEach((animation) => animation.cancel());
    };
  }, [idea, playing]);

  return (
    <div className={styles.canvas} ref={canvas} data-reorder-preview data-done={done || undefined}>
      <div className={`${intro.title} ${styles.line}`} aria-hidden="true">
        {startingLetters.map((letter) => (
          <span key={letter} data-reorder-letter={letter}>{letter.endsWith("-o") ? "o" : letter}</span>
        ))}
      </div>
      <span className={`${intro.title} ${styles.prefix}`} data-reorder-prefix aria-hidden="true">{introGreeting.trimEnd()}</span>
      <div className={intro.center} aria-hidden="true">
        <span ref={title} className={`${intro.title} ${styles.arrival}`} data-reorder-title>{introTitle}</span>
      </div>
      <IntroBack revealing={!done} />
      <p className="sr-only" role="status">{done ? introTitle : "i h o o r"}</p>
    </div>
  );
}

export default function ReorderComparison() {
  const [selected, setSelected] = useState<ReorderIdea>("two-lanes");
  const [run, setRun] = useState(0);

  return (
    <main className={comparison.page}>
      <div className={comparison.content}>
        <nav className={shared.navigation} aria-label="Portfolio previews">
          <Link className={comparison.home} href="/">Home</Link>
          <Link className={comparison.home} href="/profile-studies/transition/letter-play/downward">Downward fades</Link>
          <Link className={comparison.home} href="/profile-studies/transition/letter-play/name-tag">Name-tag endings</Link>
        </nav>
        <header className={comparison.header}>
          <div>
            <h1>Letter exchanges</h1>
            <p>Choose a version and play from <strong>i h o o r</strong>.</p>
          </div>
        </header>
        <div className={shared.controls}>
          <div className={shared.versions} role="group" aria-label="Letter exchange">
            {options.map((idea) => (
              <button
                key={idea}
                type="button"
                className={comparison.play}
                aria-pressed={selected === idea}
                onClick={() => {
                  setSelected(idea);
                  setRun(0);
                }}
              >
                {reorderIdeas[idea].name}
              </button>
            ))}
          </div>
          <button type="button" className={`${comparison.play} ${comparison.playAll}`} onClick={() => setRun((current) => current + 1)}>
            {run ? "Replay" : "Play"}
          </button>
        </div>
        <div className={shared.stage}>
          <ReorderPreview key={`${selected}:${run}`} idea={selected} playing={run > 0} />
        </div>
        <p className={shared.description}>{reorderIdeas[selected].description}</p>
      </div>
    </main>
  );
}
