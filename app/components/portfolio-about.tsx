import { IntroBack } from "./portfolio-intro";
import { nameEndingTitle, type NameEnding } from "./portfolio-intro-name-endings";
import styles from "./portfolio-intro.module.css";
import PortfolioWorkCarousel from "./portfolio-work-carousel";

export default function PortfolioAbout({ preview = false, sharedFade = false, nameEnding }: { preview?: boolean; sharedFade?: boolean; nameEnding?: NameEnding }) {
  const Surface = preview ? "section" : "main";
  const Title = preview ? "h2" : "h1";

  return (
    <Surface className={styles.about} data-intro-preview={preview || undefined} data-shared-fade={sharedFade || undefined} data-name-ending={nameEnding}>
      <IntroBack />
      <Title className={`${styles.title} ${styles.name} ${styles.aboutTitle}`}>{nameEndingTitle(nameEnding)}</Title>
      <p className={styles.aboutDescription}>
        <strong>Product designer</strong> with 10+ years across Adobe, Meta, and few startups. I believe in observing user
        journey and designing for warmth. I also develop games and personal tools.
      </p>
      <PortfolioWorkCarousel />
    </Surface>
  );
}
