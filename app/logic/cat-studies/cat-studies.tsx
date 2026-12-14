"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import AboutEditorial from "../about-editorial";
import IslandCat, { type IslandCatRig } from "../island-cat/island-cat";
import { IslandIllustration } from "../island-cat/island-cat-scene";
import sceneStyles from "../island-cat/island-cat-scene.module.css";
import { storyMotions } from "./scroll-story-motion";
import { useScrollStory } from "./use-scroll-story";
import styles from "./cat-studies.module.css";

export default function CatStudies() {
  const [selected, setSelected] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const actor = useRef<HTMLDivElement>(null);
  const rig = useRef<IslandCatRig>(null);
  const motion = storyMotions[selected];
  const controls = useScrollStory(motion, { scroller, stage, paper, art, heading, actor, rig });

  function select(index: number) {
    controls.current?.reset();
    setSelected(index);
  }

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <Link className={styles.home} href="/logic">About page</Link>
        <header className={styles.header}>
          <h1>How the cat follows the scroll</h1>
          <p>Pick a version, then scroll through About and The work or press Play.</p>
        </header>
        <div className={styles.comparison}>
          <fieldset className={styles.options}>
            <legend className="sr-only">Cat scroll animation</legend>
            {storyMotions.map(({ id, name }, index) => (
              <label className={styles.option} key={id}>
                <input type="radio" name="cat-motion" checked={selected === index} onChange={() => select(index)} />
                <span>{index + 1}. {name}</span>
              </label>
            ))}
          </fieldset>
          <label className={styles.select}>
            <span className="sr-only">Cat scroll animation</span>
            <select value={selected} onChange={(event) => select(Number(event.target.value))}>
              {storyMotions.map(({ id, name }, index) => <option value={index} key={id}>{index + 1}. {name}</option>)}
            </select>
          </label>
          <section className={styles.study} aria-label={motion.name}>
            <div className={styles.toolbar}>
              <div>
                <h2>{selected + 1}. {motion.name}</h2>
                <p>{motion.description}</p>
              </div>
              <button type="button" className={styles.play} onClick={() => controls.current?.play()}>Play</button>
            </div>
            <div className={styles.frame}>
              <div ref={scroller} className={styles.scroller} tabIndex={0} role="region" aria-label="Scrollable preview">
                <div className={styles.track}>
                  <div ref={stage} className={styles.stage} data-story-stage data-story-progress="0" data-editorial-viewport>
                    <div ref={paper} className={styles.paper} data-story-paper>
                      <figure className={styles.artwork}>
                        <IslandIllustration ref={art} sizes="(min-width: 800px) 690px, 90vw" />
                      </figure>
                      <div ref={heading} className={styles.chapter} data-story-chapter>
                        <AboutEditorial study />
                      </div>
                    </div>
                    <div className={sceneStyles.overlay} aria-hidden="true">
                      <div ref={actor} className={sceneStyles.cat} data-cat-actor data-active="false">
                        <IslandCat ref={rig} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
