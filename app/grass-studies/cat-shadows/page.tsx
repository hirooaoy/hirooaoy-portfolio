import type { Metadata } from "next";
import PortfolioGrass from "../../components/portfolio-grass";
import { grassCatShadows } from "../../components/portfolio-grass-cat-shadow";
import { PortfolioReturnLink } from "../../components/portfolio-return-transition";
import galleryStyles from "../depth/grass-depth.module.css";
import studyStyles from "../grass-studies.module.css";

export const metadata: Metadata = {
  title: "Hidden cat profiles · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function GrassCatShadows() {
  return (
    <main className={studyStyles.page}>
      <PortfolioReturnLink className={studyStyles.back} href="/">
        <span aria-hidden="true">←</span> Portfolio
      </PortfolioReturnLink>
      <section className={`${studyStyles.comparison} ${galleryStyles.comparison}`} aria-labelledby="cat-shadows-title">
        <h1 id="cat-shadows-title">Hidden cat profiles</h1>
        <ul className={galleryStyles.depths} role="list">
          {grassCatShadows.map(({ id, label }) => (
            <li key={id} className={galleryStyles.depth}>
              <figure>
                <PortfolioGrass variant="original" catShadow={id} />
                <figcaption>{label}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
