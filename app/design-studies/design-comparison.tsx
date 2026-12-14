"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import profile from "../../public/portfolio-profile.png";
import PortfolioHeadline from "../components/portfolio-headline";
import type { ProjectVariant } from "../components/portfolio-projects";
import styles from "./design-studies.module.css";

function ReplayIcon() {
  return (
    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v5h5M3.3 8a7 7 0 1 1 .5 5.2" />
    </svg>
  );
}

type Study = { id: ProjectVariant; name: string };

export default function DesignComparison({ studies }: { studies: readonly Study[] }) {
  const [replay, setReplay] = useState<{ target: ProjectVariant | "all" }>();

  useEffect(() => {
    if (!replay) return;
    const timer = window.setTimeout(() => setReplay(undefined), 360);
    return () => window.clearTimeout(timer);
  }, [replay]);

  return (
    <main className={styles.grid}>
      <header className={styles.intro}>
        <Link className={styles.back} href="/">Home</Link>
        <div>
          <h1>Design hovers</h1>
          <p>Hover over or tap “design” to replay a version. Open it full screen to try it on the homepage.</p>
          <button type="button" className={styles.playAll} onClick={() => setReplay({ target: "all" })}>
            <ReplayIcon /> Replay all
          </button>
        </div>
      </header>
      {studies.map(({ id, name }, index) => (
        <section key={id} className={styles.study} aria-labelledby={id}>
          <div className={styles.caption}>
            <h2 id={id}><span>0{index + 1}</span>{name}</h2>
            <button
              type="button"
              className={styles.control}
              aria-label={`Replay ${name}`}
              title="Replay"
              onClick={() => setReplay({ target: id })}
            >
              <ReplayIcon />
            </button>
            <Link
              href={`/design-studies?view=${id}`}
              className={styles.control}
              aria-label={`Open ${name} full screen`}
              title="Full screen"
            >
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8V3h5m4 0h5v5m0 4v5h-5m-4 0H3v-5" />
              </svg>
            </Link>
          </div>
          <div className={styles.stage} data-below={id === "clothesline" || undefined}>
            <div className={styles.sample}>
              <PortfolioHeadline
                as="p"
                className={styles.headline}
                morph
                hoverOnly
                profile={{ image: profile, variant: "lift", motion: "tilt" }}
                projects={{
                  variant: id,
                  preview: replay?.target !== "all" && replay?.target !== id,
                  onReplay: () => setReplay({ target: id }),
                }}
              />
            </div>
          </div>
        </section>
      ))}
    </main>
  );
}
