import type { Metadata } from "next";
import { PortfolioReturnLink } from "../../components/portfolio-return-transition";
import styles from "../grass-studies.module.css";
import GrassInteractionPreview from "./grass-interaction-preview";

export const metadata: Metadata = {
  title: "Grass interactions · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function GrassInteractionsPage() {
  return (
    <main className={styles.page}>
      <PortfolioReturnLink className={styles.back} href="/">
        <span aria-hidden="true">←</span> Portfolio
      </PortfolioReturnLink>
      <GrassInteractionPreview />
    </main>
  );
}
