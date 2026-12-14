import Image from "next/image";
import { journeyStops } from "./journey-stops";
import styles from "./portfolio-journey.module.css";

export const notebookStyles = ["passport", "field-notes", "linen-journal", "leather-diary", "washi-album"] as const;

export default function PortfolioJourney({ notebook }: { notebook: (typeof notebookStyles)[number] }) {
  return (
    <section id="journey" className={styles.journey} aria-label="Journey" data-notebook={notebook}>
      <Image
        className={styles.bookPhoto}
        src={`/journey-notebooks/${notebook}.webp`}
        width={720}
        height={480}
        sizes="(max-width: 50rem) 18rem, (max-width: 72.2rem) 36vw, 26rem"
        alt=""
      />
      <ol className={styles.stamps} role="list">
        {journeyStops.map(({ id, city, region }) => (
          <li key={id} className={styles.stamp} data-stamp={id}>
            <span className={styles.stampArtwork} aria-hidden="true" style={{ maskImage: `url(/journey-stamps/${id}.webp)` }} />
            <span className={styles.city}>{city}</span>
            <span className={styles.region}>{region}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
