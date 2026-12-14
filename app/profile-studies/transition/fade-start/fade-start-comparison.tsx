"use client";

import Link from "next/link";
import { useState } from "react";
import comparison from "../../profile-comparison.module.css";
import styles from "../intro-comparison.module.css";
import { fadeStartOptions } from "./fade-start-options";

type FadeStart = (typeof fadeStartOptions)[number];

export default function FadeStartComparison() {
  const [selected, setSelected] = useState<FadeStart>(fadeStartOptions[0]);
  const [run, setRun] = useState(0);

  function play(lead: FadeStart) {
    setSelected(lead);
    setRun(current => current + 1);
  }

  return (
    <main className={comparison.page}>
      <div className={comparison.content}>
        <Link className={comparison.home} href="/">Home</Link>
        <header className={comparison.header}>
          <div>
            <h1>Bio fade timing</h1>
            <p>Pick how long before hiroo lands the fade should start.</p>
          </div>
        </header>
        <div className={styles.controls}>
          <div className={styles.versions} role="group" aria-label="Fade start before landing">
            {fadeStartOptions.map(lead => (
              <button key={lead} className={comparison.play} type="button" aria-pressed={selected === lead} onClick={() => play(lead)}>
                {lead} ms
              </button>
            ))}
          </div>
          <button className={styles.reset} type="button" onClick={() => play(selected)}>{run ? "Replay" : "Play"}</button>
        </div>
        <div className={styles.stage}>
          <iframe
            key={`${selected}:${run}`}
            className={styles.previewFrame}
            src={`/profile-studies/transition/fade-start/${selected}${run ? "?play=1" : ""}`}
            title={`Portfolio transition with the fade starting ${selected} ms before hiroo lands`}
          />
        </div>
      </div>
    </main>
  );
}
