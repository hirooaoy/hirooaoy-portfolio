"use client";

import Link from "next/link";
import { useState } from "react";
import comparison from "../../profile-studies/profile-comparison.module.css";
import { pencilOutlineOptions } from "./entrance-options";
import styles from "./entrance-comparison.module.css";

type OutlineId = (typeof pencilOutlineOptions)[number]["id"];

export default function EntranceComparison() {
  const [allRuns, setAllRuns] = useState(0);
  const [runs, setRuns] = useState<Partial<Record<OutlineId, number>>>({});

  return (
    <main className={comparison.page}>
      <div className={comparison.content}>
        <nav aria-label="Portfolio">
          <Link className={comparison.home} href="/logic">About page</Link>
        </nav>
        <header className={comparison.header}>
          <div>
            <h1>About entrance studies</h1>
            <p>Color and Back start fading in before the caption finishes.</p>
          </div>
          <button type="button" className={`${comparison.play} ${comparison.playAll}`} onClick={() => setAllRuns((current) => current + 1)}>
            Play all
          </button>
        </header>
        <ul className={styles.options}>
          {pencilOutlineOptions.map(({ id, name, detail }) => {
            const href = `/logic/entrance-studies/${id}`;
            const run = allRuns + (runs[id] ?? 0);
            const action = run ? "Replay" : "Play";

            return (
              <li className={styles.option} key={id}>
                <div className={styles.caption}>
                  <div>
                    <h2>{name}</h2>
                    <p>{detail}</p>
                  </div>
                  <button
                    type="button"
                    className={comparison.play}
                    onClick={() => setRuns((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }))}
                    aria-label={`${action} ${name}`}
                  >
                    {action}
                  </button>
                </div>
                <iframe
                  className={styles.preview}
                  key={run}
                  src={`${href}${run ? "" : "?still=1"}`}
                  title={`${name} About page preview`}
                />
                <div className={styles.actions}>
                  <Link
                    className={comparison.home}
                    href={`${href}?from=home`}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Try from homepage with ${name}`}
                  >
                    Try from homepage <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
