"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import profile from "../../public/portfolio-profile.png";
import PortfolioHeadline, { type PortfolioProfileMotion, type PortfolioProfileVariant } from "../components/portfolio-headline";
import styles from "./profile-comparison.module.css";

const placementOptions = [
  { variant: "lift", name: "Soft lift", description: "A gentle rise just above and left of the I." },
  { variant: "cameo", name: "Tilted cameo", description: "A larger portrait with a narrow rim and a stronger tilt." },
  { variant: "pop", name: "Pop above", description: "A quick upward pop with a slight clockwise tilt." },
  { variant: "swing", name: "Swing out", description: "A wider swing to the upper left." },
  { variant: "beside", name: "Beside the line", description: "A short slide to the left, close to the height of the text." },
] satisfies { variant: PortfolioProfileVariant; name: string; description: string }[];

const motionOptions = [
  { motion: "fade", name: "Still fade", description: "Fades in at its final size, position, and angle." },
  { motion: "rise", name: "Short rise", description: "Rises about 11 pixels without growing or turning." },
  { motion: "zoom", name: "Gentle zoom", description: "Starts slightly smaller and grows in place." },
  { motion: "reveal", name: "Round reveal", description: "Opens outward from the center like an iris." },
  { motion: "tilt", name: "Tilt into place", description: "Drifts in from the left and settles into the final tilt." },
] satisfies { motion: PortfolioProfileMotion; name: string; description: string }[];

type Playback = { target: PortfolioProfileMotion | "all"; visible: boolean };

export default function ProfileComparison({ mode = "placement" }: { mode?: "placement" | "motion" }) {
  const compareMotion = mode === "motion";
  const options = compareMotion ? motionOptions : placementOptions;
  const [showAll, setShowAll] = useState(true);
  const [playback, setPlayback] = useState<Playback | null>(null);

  useEffect(() => {
    if (!playback) return;
    const timer = window.setTimeout(
      () => setPlayback(playback.visible ? null : { ...playback, visible: true }),
      playback.visible ? 1250 : 400,
    );
    return () => window.clearTimeout(timer);
  }, [playback]);

  function play(target: Playback["target"]) {
    setPlayback((current) => ({ target, visible: !current?.visible }));
  }

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <Link className={styles.home} href="/">Home</Link>
        <header className={styles.header}>
          <div>
            <h1>{compareMotion ? "Profile entrance studies" : "Profile hover studies"}</h1>
            <p>{compareMotion
              ? "Each portrait lands in the same spot. Hover over “I” or press Play."
              : "Toggle portraits to compare. With a pointer, hover over the “I” to replay each option."}</p>
          </div>
          {compareMotion ? (
            <button type="button" className={`${styles.play} ${styles.playAll}`} onClick={() => play("all")}>Play all</button>
          ) : (
            <label className={styles.toggle}>
              <input type="checkbox" checked={showAll} onChange={(event) => setShowAll(event.target.checked)} />
              Show all portraits
            </label>
          )}
        </header>
        <ol className={styles.options}>
          {options.map((option, index) => {
            const { name, description } = option;
            const motion = "motion" in option ? option.motion : undefined;
            const variant = "variant" in option ? option.variant : "lift";
            const preview = motion
              ? playback?.visible && (playback.target === motion || playback.target === "all")
              : showAll;

            return (
              <li key={name} className={styles.option}>
                <div className={styles.stage}>
                  <PortfolioHeadline as="p" morph hoverOnly profile={{ image: profile, variant, motion, preview }} />
                </div>
                <div className={styles.caption}>
                  <div>
                    <h2>{index + 1}. {name}</h2>
                    <p>{description}</p>
                  </div>
                  {motion && (
                    <button type="button" className={styles.play} onClick={() => play(motion)} aria-label={`Play ${name}`}>
                      Play
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
