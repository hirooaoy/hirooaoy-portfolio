import { homeWarmthTreatment, type WarmthTreatment } from "./portfolio-inline-bio-warmth";
import { introName } from "./portfolio-intro-motion";
import styles from "./portfolio-inline-bio.module.css";
import PortfolioWorkCarousel from "./portfolio-work-carousel";

export function PortfolioInlineBioCopy({ withActor = false, warmth }: { withActor?: boolean; warmth?: WarmthTreatment }) {
  return (
    <div className={styles.copy}>
      <p data-inline-part="bio">
        <span className={styles.part} data-inline-part="greeting">{"Hi. I'm "}</span>
        <span className={styles.slot} data-inline-part="slot">
          <span data-inline-part="name">{introName}</span>
          {withActor && <span className={styles.actor} aria-hidden="true" data-inline-part="actor">{introName}</span>}
        </span>
        <span className={styles.part} data-inline-part="punctuation">, a product designer.</span>{" "}
        <span className={styles.part} data-inline-part="body">
          I like to <em>observe</em> user journey and <em>design</em> for{" "}
          {warmth ? <span className={styles.warmth} data-warmth={warmth}>warmth</span> : "warmth"}. I also develop games and personal tools.
        </span>
      </p>
      <p className={styles.workHistory} data-inline-part="work-history">
        Currently leading expansion at Preply
        <br />
        Previously at Adobe AI, WhatsApp, Instagram, and few startups
      </p>
    </div>
  );
}

export function PortfolioInlineBioLanding({ settled = false, withWork = false }: { settled?: boolean; withWork?: boolean }) {
  return (
    <div className={`${styles.surface} ${styles.landing}`} data-inline-landing={settled ? "settled" : "moving"} aria-hidden="true" inert>
      <PortfolioInlineBioCopy warmth={homeWarmthTreatment} />
      {withWork && <PortfolioWorkCarousel />}
    </div>
  );
}
