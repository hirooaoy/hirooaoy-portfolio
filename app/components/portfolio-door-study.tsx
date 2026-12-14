"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import PortfolioDoor from "./portfolio-door";
import type { DoorDesign } from "./portfolio-door-designs";
import PortfolioHeadline from "./portfolio-headline";
import { sketchStyles, type SketchStyle } from "./portfolio-slab-strokes";
import styles from "./portfolio-home.module.css";
import doorStyles from "./portfolio-door.module.css";

export default function PortfolioDoorStudy() {
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  const [preview, setPreview] = useState(false);
  const [design, setDesign] = useState<DoorDesign>("woodland");
  const [sketch, setSketch] = useState<SketchStyle>("contour");
  const openLogic = useCallback(() => router.push("/logic"), [router]);
  const cancelDoor = useCallback(() => setOpening(false), []);

  function enterLogic() {
    if (opening) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      openLogic();
      return;
    }
    setOpening(true);
  }

  return (
    <main className={styles.home} data-opening={opening}>
      <aside className={doorStyles.study} aria-label="Door sketch comparison">
        <label>
          Door
          <select value={design} disabled={opening} onChange={(event) => setDesign(event.target.value as DoorDesign)}>
            <option value="woodland">Woodland Door</option>
            <option value="fallen-slab">Fallen Slab</option>
          </select>
        </label>
        {design === "fallen-slab" && (
          <label>
            Sketch
            <select value={sketch} disabled={opening} onChange={(event) => setSketch(event.target.value as SketchStyle)}>
              {Object.entries(sketchStyles).map(([key, pass]) => <option key={key} value={key}>{pass.label}</option>)}
            </select>
          </label>
        )}
        <p>{design === "fallen-slab" && `${sketchStyles[sketch].hint} `}Hover over Logic to try it.</p>
      </aside>
      <PortfolioDoor className={styles.headline} preview={preview && !opening} active={opening} design={design} sketch={sketch} finish={openLogic} cancel={cancelDoor}>
        <PortfolioHeadline
          morph
          logicLink={{ href: "/logic", portal: { active: opening, enter: enterLogic, preview: setPreview } }}
        />
      </PortfolioDoor>
    </main>
  );
}
