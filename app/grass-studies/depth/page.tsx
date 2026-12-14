import type { Metadata } from "next";
import PortfolioGrass from "../../components/portfolio-grass";
import { PortfolioReturnLink } from "../../components/portfolio-return-transition";
import studyStyles from "../grass-studies.module.css";
import styles from "./grass-depth.module.css";

const shadeDepths = [
  { name: "Current", lift: 0 },
  { name: "Slight lift", lift: 0.22 },
  { name: "Soft shade", lift: 0.45 },
  { name: "Open shade", lift: 0.7 },
  { name: "Lightest", lift: 1 },
] as const;

export const metadata: Metadata = {
  title: "Grass shadow depth · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function GrassShadowDepth() {
  return (
    <main className={studyStyles.page}>
      <PortfolioReturnLink className={studyStyles.back} href="/">
        <span aria-hidden="true">←</span> Portfolio
      </PortfolioReturnLink>
      <section className={`${studyStyles.comparison} ${styles.comparison}`} aria-labelledby="shadow-depth-title">
        <h1 id="shadow-depth-title">Grass shadow depth</h1>
        <ul className={styles.depths} role="list">
          {shadeDepths.map(({ name, lift }) => (
            <li key={name} className={styles.depth}>
              <figure>
                <PortfolioGrass variant="original" shadeLift={lift} />
                <figcaption>{name}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
