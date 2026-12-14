"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import boatCartoon from "../../../public/book-studies/boat-cartoon-transparent.png";
import {
  illustrationEntrances, illustrationFinishDuration, illustrationInkEntrances,
  type IllustrationEntrance, type IllustrationInkEntrance,
} from "../../components/portfolio-illustration-entrances";
import PortfolioIllustrationReveal from "../../components/portfolio-illustration-reveal";
import comparison from "../../profile-studies/profile-comparison.module.css";
import styles from "./illustration-comparison.module.css";

type Option = {
  id: IllustrationEntrance | IllustrationInkEntrance;
  name: string;
  detail: string;
  entrance: IllustrationEntrance;
  inkVariant?: IllustrationInkEntrance;
  seconds?: string;
};

const entranceOptions: Option[] = illustrationEntrances.map((option) => ({ ...option, entrance: option.id }));
const inkOptions: Option[] = illustrationInkEntrances.map(({ id, name, detail, color, colorStart, colorDuration }) => ({
  id, name, detail, entrance: "ink", inkVariant: id,
  seconds: ((colorStart + colorDuration + (color === "wash" ? 0 : illustrationFinishDuration)) / 1000).toFixed(1),
}));

export default function IllustrationComparison({ mode = "entrances" }: { mode?: "entrances" | "ink" }) {
  const isInk = mode === "ink";
  const options = isInk ? inkOptions : entranceOptions;
  const [allRuns, setAllRuns] = useState(0);
  const [runs, setRuns] = useState<Partial<Record<Option["id"], number>>>({});

  function replay(id: Option["id"]) {
    setRuns((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
  }

  return (
    <main className={comparison.page}>
      <div className={comparison.content}>
        <nav className={styles.navigation} aria-label="Illustration studies">
          <Link className={comparison.home} href="/logic">About page</Link>
          <Link className={comparison.home} href={isInk ? "/logic/illustration-studies" : "/logic/illustration-studies/ink-and-color"}>
            {isInk ? "All entrance styles" : "Slower Ink and Color studies"}
          </Link>
        </nav>
        <header className={comparison.header}>
          <div>
            <h1>{isInk ? "Ink and Color loading studies" : "Illustration entrance studies"}</h1>
            <p>{isInk ? "Ten slower ways to bring in the linework and color." : "Play each option to compare how the same artwork draws in."}</p>
          </div>
          <button type="button" className={`${comparison.play} ${comparison.playAll}`} onClick={() => setAllRuns((current) => current + 1)}>Play all</button>
        </header>
        <ol className={comparison.options}>
          {options.map(({ id, name, detail, entrance, inkVariant, seconds }, index) => {
            const run = allRuns + (runs[id] ?? 0);
            return (
              <li className={comparison.option} key={id} data-entrance={id}>
                <div className={styles.stage}>
                  <PortfolioIllustrationReveal key={run} entrance={entrance} inkVariant={inkVariant} play={run > 0}>
                    <Image
                      src={boatCartoon}
                      alt="A black cat by a fire on an island. Maybe I should’ve made a boat."
                      sizes="(min-width: 1050px) 350px, (min-width: 695px) 45vw, 91vw"
                    />
                  </PortfolioIllustrationReveal>
                </div>
                <div className={comparison.caption}>
                  <div>
                    <h2>{index + 1}. {name}</h2>
                    <p>{detail}</p>
                    {seconds && <p className={styles.timing}>{seconds} sec</p>}
                  </div>
                  <button className={comparison.play} type="button" onClick={() => replay(id)} aria-label={`Play ${name}`}>
                    Play
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
