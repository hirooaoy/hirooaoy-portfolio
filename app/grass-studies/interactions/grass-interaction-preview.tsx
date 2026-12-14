"use client";

import { useState } from "react";
import PortfolioGrass from "../../components/portfolio-grass";
import { grassInteractions, type GrassInteraction } from "../../components/portfolio-grass-interaction";
import styles from "../grass-studies.module.css";

export default function GrassInteractionPreview() {
  const [interaction, setInteraction] = useState<GrassInteraction>(grassInteractions[0].id);
  const active = grassInteractions.find(({ id }) => id === interaction) ?? grassInteractions[0];

  return (
    <section className={styles.comparison} aria-labelledby="interaction-title">
      <h1 id="interaction-title">Grass interactions</h1>
      <fieldset className={styles.choices}>
        <legend className="sr-only">Grass interaction</legend>
        {grassInteractions.map(({ id, label }) => (
          <label key={id} className={styles.choice}>
            <input
              type="radio"
              name="grass-interaction"
              value={id}
              checked={interaction === id}
              onChange={() => setInteraction(id)}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.interactiveArtwork}>
        <PortfolioGrass variant="original" eager wind interaction={interaction} />
      </div>
      <p className={styles.interactionHint} aria-live="polite">{active.description}</p>
      <p className={styles.motionNote}>Your reduced-motion setting keeps the grass still.</p>
    </section>
  );
}
