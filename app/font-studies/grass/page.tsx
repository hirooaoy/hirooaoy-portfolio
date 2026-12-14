import type { Metadata } from "next";
import { Bricolage_Grotesque, Fraunces, Instrument_Serif, Kalam } from "next/font/google";
import Link from "next/link";
import PortfolioGrass from "../../components/portfolio-grass";
import PortfolioHome from "../../components/portfolio-home";
import { homeInlineBioTiming } from "../../components/portfolio-inline-bio-timings";
import { homeIntroCuts } from "../../components/portfolio-intro-cuts";
import { defaultDownwardVersion } from "../../components/portfolio-intro-letter-play";
import { homeNameEnding } from "../../components/portfolio-intro-name-endings";
import { PortfolioReturnLink } from "../../components/portfolio-return-transition";
import styles from "./grass-font-studies.module.css";

const bricolage = Bricolage_Grotesque({ weight: "400", subsets: ["latin"], preload: false });
const instrument = Instrument_Serif({ weight: "400", subsets: ["latin"], preload: false });
const fraunces = Fraunces({ weight: "400", subsets: ["latin"], preload: false });
const kalam = Kalam({ weight: "300", subsets: ["latin"], preload: false });

const typefaces = [
  { id: "geist", name: "Geist", className: `${styles.geist} text-2xl` },
  { id: "bricolage", name: "Bricolage Grotesque", className: `${bricolage.className} text-2xl` },
  { id: "instrument", name: "Instrument Serif", className: `${instrument.className} text-[1.875rem] leading-9` },
  { id: "fraunces", name: "Fraunces", className: `${fraunces.className} text-2xl` },
  { id: "kalam", name: "Kalam Light", className: `${kalam.className} text-[1.75rem] leading-9` },
] as const;

export const metadata: Metadata = {
  title: "Grass headline typefaces · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default async function GrassFontStudies({ searchParams }: {
  searchParams: Promise<{ font?: string | string[] }>;
}) {
  const { font } = await searchParams;
  const selected = typefaces.find(({ id }) => id === font) ?? typefaces[0];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <PortfolioReturnLink href="/" className={styles.back}>
          <span aria-hidden="true">←</span> Portfolio
        </PortfolioReturnLink>
        <nav aria-label="Headline typefaces" className={styles.choices}>
          {typefaces.map(({ id, name }) => (
            <Link
              key={id}
              href={{ pathname: "/font-studies/grass", query: { font: id } }}
              aria-current={selected.id === id ? "page" : undefined}
              scroll={false}
            >
              {name}
            </Link>
          ))}
        </nav>
      </header>
      <PortfolioHome
        artwork={<PortfolioGrass variant="original" eager />}
        headlineTypeface={selected.className}
        projects={{ variant: "fan" }}
        introVersion={defaultDownwardVersion}
        introCuts={homeIntroCuts}
        nameEnding={homeNameEnding}
        inlineBioTiming={homeInlineBioTiming}
      />
    </div>
  );
}
