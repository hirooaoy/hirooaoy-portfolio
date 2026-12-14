import Image from "next/image";
import { journeyStops } from "./journey-stops";
import journeyStyles from "./portfolio-journey.module.css";
import styles from "./portfolio-stamp-collection.module.css";

const woodStyles = ["rubber-stamps", "round-beech", "cherry-wood", "hex-oak", "walnut", "birch-label"] as const;

export const stampStyles = ["postage", "souvenir-sheet", "die-cut", "glassine", ...woodStyles] as const;

export default function PortfolioStampCollection({ variant = "birch-label" }: { variant?: (typeof stampStyles)[number] }) {
  const engraved = variant === "postage" || variant === "glassine";
  const wooden = woodStyles.some((style) => style === variant);

  return (
    <section id="journey" className={`${journeyStyles.journey} ${styles.collection}`} aria-label="Journey" data-stamps={variant} data-wooden={wooden || undefined}>
      {variant === "glassine" && (
        <Image className={styles.sleeve} src="/journey-collectibles/glassine-sleeve.webp" width={720} height={480} sizes="(max-width: 50rem) 288px, 416px" alt="" />
      )}
      <ol className={styles.pieces} role="list">
        {journeyStops.map(({ id, city, region }) => (
          <li className={styles.piece} key={id} data-stamp={id}>
            <div className={styles.paper}>
              <div className={styles.print}>
                {engraved ? (
                  <Image className={styles.engraving} src={`/journey-collectibles/${id}.webp`} width={400} height={300} sizes="(max-width: 50rem) 85px, 125px" alt="" />
                ) : (
                  <span className={styles.inkArt} aria-hidden="true" style={{ maskImage: `url(/journey-stamps/${id}.webp)` }} />
                )}
                <span className={styles.city}>{city}</span>
                <span className={styles.region}>{region}</span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
