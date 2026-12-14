"use client";

import { useRef, useState, type CSSProperties } from "react";
import PortfolioBackLink from "../components/portfolio-back-link";
import { getPencilColorPlan, type PencilColorEntrance } from "../components/portfolio-illustration-entrances";
import AboutEditorial from "./about-editorial";
import { IslandIllustration } from "./island-cat/island-cat-scene";
import NativeIslandCatFollower from "./native-island-cat-follower";
import styles from "./logic.module.css";

export default function LogicScreen({ pencilEntrance, fadeIllustration = false }: {
  pencilEntrance?: PencilColorEntrance;
  fadeIllustration?: boolean;
}) {
  const artworkRef = useRef<HTMLDivElement>(null);
  const editorialRef = useRef<HTMLDivElement>(null);
  const [artworkReady, setArtworkReady] = useState(false);
  const [entranceComplete, setEntranceComplete] = useState(false);
  const pencilFade = pencilEntrance ? getPencilColorPlan(pencilEntrance).pencilFade : undefined;
  const backStyle = pencilFade ? {
    "--back-delay": `${pencilFade.delay}ms`,
    animationDuration: pencilFade.easing ? `${pencilFade.backDuration ?? pencilFade.duration}ms` : undefined,
    animationTimingFunction: pencilFade.easing,
  } as CSSProperties : undefined;

  return (
    <main className={styles.page} data-pencil-entrance={pencilEntrance} data-illustration-fade={fadeIllustration || undefined}>
      <nav
        className={styles.navigation}
        aria-label="Portfolio"
        style={backStyle}
      >
        <PortfolioBackLink variant="soft" animateIn={false} />
      </nav>
      <div className={styles.content}>
        <figure
          className={styles.illustration}
          data-artwork-ready={fadeIllustration ? artworkReady : undefined}
        >
          <IslandIllustration
            ref={artworkRef}
            sizes="(min-width: 950px) 688px, (min-width: 640px) 73vw, calc(100vw - 2.5rem)"
            pencilEntrance={pencilEntrance}
            fadeIn={fadeIllustration}
            onArtworkReady={fadeIllustration ? () => setArtworkReady(true) : undefined}
            onColorComplete={() => setEntranceComplete(true)}
          />
        </figure>
        <div ref={editorialRef} className={styles.editorial}>
          <AboutEditorial />
        </div>
      </div>
      {(!(pencilEntrance || fadeIllustration) || entranceComplete) && (
        <NativeIslandCatFollower artworkRef={artworkRef} editorialRef={editorialRef} />
      )}
    </main>
  );
}
