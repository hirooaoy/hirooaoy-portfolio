import type { Metadata } from "next";
import { PortfolioReturnLink } from "../components/portfolio-return-transition";
import GrassComparison from "./grass-comparison";
import styles from "./grass-studies.module.css";

export const metadata: Metadata = {
  title: "Grass shadow studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function GrassStudies() {
  return (
    <main className={styles.page}>
      <PortfolioReturnLink className={styles.back} href="/">
        <span aria-hidden="true">←</span> Portfolio
      </PortfolioReturnLink>
      <GrassComparison />
    </main>
  );
}
