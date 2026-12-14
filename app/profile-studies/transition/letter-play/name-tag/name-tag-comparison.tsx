"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { IntroBack } from "../../../../components/portfolio-intro";
import intro from "../../../../components/portfolio-intro.module.css";
import comparison from "../../../profile-comparison.module.css";
import shared from "../../intro-comparison.module.css";
import styles from "./name-tag-comparison.module.css";
import { nameTagIdeas, playNameTag, type NameTagIdea } from "./name-tag-motion";

const name = ["h", "i", "r", "o", "o"];
const options = Object.keys(nameTagIdeas) as NameTagIdea[];

function NameTagPreview({ idea, playing }: { idea: NameTagIdea; playing: boolean }) {
  const canvas = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useLayoutEffect(() => {
    if (!playing || !canvas.current) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || typeof Element.prototype.animate !== "function") {
      const frame = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(frame);
    }

    const stage = canvas.current;
    const width = stage.clientWidth;
    const playback = playNameTag(stage, idea);
    const adjust = () => {
      if (motion.matches || width !== stage.clientWidth) {
        playback.animations.forEach((animation) => animation.cancel());
        setDone(true);
      }
    };

    void playback.finished.then(() => setDone(true), () => {});
    window.addEventListener("resize", adjust);
    motion.addEventListener("change", adjust);
    return () => {
      window.removeEventListener("resize", adjust);
      motion.removeEventListener("change", adjust);
      playback.animations.forEach((animation) => animation.cancel());
    };
  }, [idea, playing]);

  return (
    <div className={styles.canvas} ref={canvas} data-tag-preview={idea} data-done={done || undefined}>
      <div className={styles.anchor} aria-hidden="true">
        <div className={styles.sticker} data-name-tag>
          <div className={styles.headerBand} data-tag-band />
          <div className={styles.field} data-tag-field />
          <div className={styles.footerBand} data-tag-band />
          <div className={styles.print} data-tag-print>
            <strong>HELLO</strong>
            <span>my name is</span>
          </div>
          <span className={`${intro.title} ${styles.name}`} data-tag-name>
            {name.map((letter, index) => <span key={index}>{letter}</span>)}
          </span>
        </div>
      </div>
      <div className={`${intro.title} ${styles.letters}`} aria-hidden="true">
        {name.map((letter, index) => <span key={index} data-tag-glyph>{letter}</span>)}
      </div>
      <IntroBack revealing={!done} />
      <p className="sr-only" role="status">{done ? "Hello, my name is hiroo" : "h i r o o"}</p>
    </div>
  );
}

export default function NameTagComparison() {
  const [selected, setSelected] = useState<NameTagIdea>("classic");
  const [run, setRun] = useState(0);

  return (
    <main className={comparison.page}>
      <div className={comparison.content}>
        <nav className={shared.navigation} aria-label="Portfolio previews">
          <Link className={comparison.home} href="/">Home</Link>
          <Link className={comparison.home} href="/profile-studies/transition/letter-play/reorder">Letter exchanges</Link>
          <Link className={comparison.home} href="/profile-studies/transition/letter-play/downward">Downward fades</Link>
        </nav>
        <header className={comparison.header}>
          <div>
            <h1>Name-tag endings</h1>
            <p>Choose a version and play from <strong>h i r o o</strong>.</p>
          </div>
        </header>
        <div className={shared.controls}>
          <div className={shared.versions} role="group" aria-label="Name-tag ending">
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
                {nameTagIdeas[idea].name}
              </button>
            ))}
          </div>
          <button type="button" className={`${comparison.play} ${comparison.playAll}`} onClick={() => setRun((current) => current + 1)}>
            {run ? "Replay" : "Play"}
          </button>
        </div>
        <div className={shared.stage}>
          <NameTagPreview key={`${selected}:${run}`} idea={selected} playing={run > 0} />
        </div>
        <p className={shared.description}>{nameTagIdeas[selected].description}</p>
      </div>
    </main>
  );
}
