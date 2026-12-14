import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import PortfolioInlineBio from "../components/portfolio-inline-bio";
import { homeInlineBioVersion } from "../components/portfolio-inline-bio-versions";
import { homeWarmthTreatment } from "../components/portfolio-inline-bio-warmth";
import { homeNameEnding, nameEndingTitle } from "../components/portfolio-intro-name-endings";
import styles from "./about-details.module.css";

export const metadata: Metadata = {
  title: `${nameEndingTitle(homeNameEnding)} · Hiroo Aoyama`,
};

function AboutSection({ title, children, withImage = true }: { title: string; children: ReactNode; withImage?: boolean }) {
  return (
    <section className={styles.details}>
      <div className={styles.text}>
        <h2 className={styles.subtitle}>{title}</h2>
        <div className={styles.copy}>{children}</div>
      </div>
      {withImage && <div className={styles.imagePlaceholder} role="img" aria-label="Image placeholder" />}
    </section>
  );
}

export default function AboutPage() {
  return (
    <PortfolioInlineBio version={homeInlineBioVersion} warmth={homeWarmthTreatment}>
      <AboutSection title="About me as designer">
        <p>
          I’m a product designer and currently lead expansion at Preply. I like seeing how people do things before I design anything for them.
          At WhatsApp, that meant looking at how sellers ran their businesses. At Instagram, I wanted to understand what made fans feel appreciated during a livestream.
          I use what I learn from people to help teams decide what to tackle first and where it’s worth taking another pass.
        </p>
        <p>
          Does this person care about their work? Are they proud to let someone use what they’ve built?
          I ask myself those questions when a design feels done. I want people to feel that care in the small moments that make something a joy to use.
        </p>
      </AboutSection>
      <AboutSection title="My top case studies">
        <ol>
          <li>Expand Preply to Non-Language Subjects</li>
          <li><Link href="/adobe-acrobat">Create guideline for all AI features on Acrobat</Link></li>
          <li><Link href="/whatsapp-payments">Design 0→1 for WhatsApp Business dashboard</Link></li>
        </ol>
      </AboutSection>
      <AboutSection title="My other works">
        <ul>
          <li>a</li>
          <li>b</li>
          <li>c</li>
          <li>d</li>
          <li>e</li>
          <li>f</li>
        </ul>
      </AboutSection>
      <AboutSection title="Contact me" withImage={false}>
        <p><a href="mailto:hirooaoy@gmail.com">Email me</a></p>
      </AboutSection>
    </PortfolioInlineBio>
  );
}
