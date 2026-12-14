import type { Metadata } from "next";
import Link from "next/link";
import PortfolioBackLink, { type PortfolioBackVariant } from "../../components/portfolio-back-link";
import styles from "./back-studies.module.css";

export const metadata: Metadata = {
  title: "Back button studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

const options = [
  { variant: "outline", name: "Outlined circle", description: "A thin ink ring." },
  { variant: "soft", name: "Soft circle", description: "A quiet, shaded background." },
  { variant: "solid", name: "Solid circle", description: "A cream chevron on a black disc." },
  { variant: "sketch", name: "Hand-drawn ring", description: "An uneven outline with a heavier edge." },
  { variant: "tile", name: "Rounded tile", description: "A square frame with rounded corners." },
] satisfies { variant: PortfolioBackVariant; name: string; description: string }[];

export default function BackStudies() {
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <Link className={styles.logic} href="/logic">Logic page</Link>
        <h1>Back button studies</h1>
        <ol className={styles.options}>
          {options.map(({ variant, name, description }, index) => (
            <li key={variant} className={styles.option}>
              <div className={styles.stage}>
                <div className={styles.control}>
                  <PortfolioBackLink variant={variant} label={`Back, ${name}`} />
                </div>
                <p>Logical design</p>
              </div>
              <div className={styles.caption}>
                <h2>{index + 1}. {name}</h2>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
