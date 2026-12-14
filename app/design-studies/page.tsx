import type { Metadata } from "next";
import Link from "next/link";
import PortfolioHome from "../components/portfolio-home";
import { homeInlineBioTiming } from "../components/portfolio-inline-bio-timings";
import { homeIntroCuts } from "../components/portfolio-intro-cuts";
import { defaultDownwardVersion } from "../components/portfolio-intro-letter-play";
import { homeNameEnding } from "../components/portfolio-intro-name-endings";
import DesignComparison from "./design-comparison";
import styles from "./design-studies.module.css";

export const metadata: Metadata = {
  title: "Design hovers · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

const studies = [
  { id: "fan", name: "Fan" },
  { id: "filmstrip", name: "Filmstrip" },
  { id: "bubbles", name: "Bubbles" },
  { id: "clothesline", name: "Clothesline" },
  { id: "accordion", name: "Accordion" },
] as const;

export default async function DesignStudies({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) {
  const { view } = await searchParams;
  const selected = studies.find(({ id }) => id === view);
  if (!selected) return <DesignComparison studies={studies} />;

  return (
    <>
      <Link href="/design-studies" className={`${styles.back} ${styles.backToGrid}`}>All five</Link>
      <PortfolioHome
        projects={{ variant: selected.id }}
        introVersion={defaultDownwardVersion}
        introCuts={homeIntroCuts}
        nameEnding={homeNameEnding}
        inlineBioTiming={homeInlineBioTiming}
      />
    </>
  );
}
