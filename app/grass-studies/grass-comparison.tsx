"use client";

import { useState } from "react";
import PortfolioGrass, { grassShadowVariants, type GrassShadowVariant } from "../components/portfolio-grass";
import styles from "./grass-studies.module.css";

export default function GrassComparison() {
  const [shadow, setShadow] = useState<GrassShadowVariant>(grassShadowVariants[0].id);

  return (
    <section className={styles.comparison} aria-labelledby="shadow-title">
      <h1 id="shadow-title">Grass shadow studies</h1>
      <fieldset className={styles.choices}>
        <legend className="sr-only">Shadow effect</legend>
        {grassShadowVariants.map(({ id, label }) => (
          <label key={id} className={styles.choice}>
            <input type="radio" name="shadow" value={id} checked={shadow === id} onChange={() => setShadow(id)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p className={styles.motionNote}>Your reduced-motion setting keeps the shadow still.</p>
      <div className={styles.artwork}>
        <PortfolioGrass variant={shadow} eager />
      </div>
    </section>
  );
}
