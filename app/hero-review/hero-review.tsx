"use client";

import { useState, type CSSProperties } from "react";
import { Liquid } from "liquid-gooey";
import Image from "next/image";
import Link from "next/link";
import styles from "./hero-review.module.css";
import { getStampCrop, stampLayouts } from "./stamps";

const concepts = [
  { id: "open", name: "Open" },
  { id: "paper", name: "Paper" },
  { id: "cobalt", name: "Cobalt" },
  { id: "warm", name: "Warm" },
  { id: "ink", name: "Ink" },
] as const;

type Concept = (typeof concepts)[number];

const frogStudies = [
  { id: "pennant", title: "Pennant", alt: "A squat frog knight holding a small pennant" },
  { id: "shield", title: "Shield", alt: "A frog knight carrying a round shield" },
  { id: "strider", title: "Wayfarer", alt: "A long-legged frog knight with a trailing scarf and a spark in its palm" },
  { id: "rest", title: "Book Break", alt: "A frog knight sitting on a stone and reading an open book" },
  { id: "hop", title: "Leap", alt: "A frog knight in mid-hop with its webbed feet spread" },
];

const brandMarks = {
  Preply: "M2 17 18 3v8L2 25zm5 5L23 8v8L7 30z",
  Adobe: "M2 3h8L2 21zm12 0h8v18zm-2 7 6 11h-4l-1.2-3H9z",
  WhatsApp: "M12 2a9.7 9.7 0 0 0-8.4 14.5L2 22l5.6-1.5A9.7 9.7 0 1 0 12 2Zm0 1.8a7.9 7.9 0 1 1-4 14.7l-.3-.2-3.2.9.9-3.1-.2-.4A7.9 7.9 0 0 1 12 3.8Zm-3.2 3c-.3 0-.6.1-.8.4-.3.3-.7.9-.7 1.7 0 .9.6 1.8.7 1.9.1.1 1.5 2.6 3.9 3.6 1.9.8 2.4.6 2.8.5.5-.1 1.3-.6 1.5-1.1.2-.5.2-.9.1-1l-.5-.3-1.6-.8c-.2-.1-.4-.1-.6.2l-.8.9c-.1.2-.3.2-.5.1-.3-.1-1.1-.5-1.9-1.2-.6-.5-1-1.2-1.2-1.5-.1-.2 0-.3.1-.4l.4-.4.2-.4c.1-.1.1-.3 0-.4l-.7-1.7c-.1-.2-.2-.2-.4-.2Z",
  Instagram: "M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Zm0 1.9a3.6 3.6 0 0 0-3.6 3.6v9a3.6 3.6 0 0 0 3.6 3.6h9a3.6 3.6 0 0 0 3.6-3.6v-9a3.6 3.6 0 0 0-3.6-3.6ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.9a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Zm5.2-3.4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z",
} as const;

function Brand({ name }: { name: keyof typeof brandMarks }) {
  return (
    <span className={styles.brand} data-brand={name}>
      <span className={styles.brandIcon} aria-hidden="true">
        <svg viewBox={name === "Preply" ? "0 0 26 32" : "0 0 24 24"}>
          <path fill="currentColor" fillRule="evenodd" d={brandMarks[name]} />
        </svg>
      </span>
      {name}
    </span>
  );
}

function ConceptPreview({ concept }: { concept: Concept }) {
  return (
    <article className={styles.frame} aria-label={`${concept.name} hero`}>
      <div className={styles.hero} data-concept={concept.id}>
        <div className={styles.art} aria-hidden="true">
          {stampLayouts[concept.id].map(([name, x, y]) => {
            const crop = getStampCrop(name);
            return (
              <span
                key={name}
                className={styles.stamp}
                style={{
                  "--x": `${x}%`,
                  "--y": `${y}%`,
                  backgroundSize: crop.size,
                  backgroundPosition: crop.position,
                } as CSSProperties}
              />
            );
          })}
        </div>

        <div className={styles.signature}>Hiroo Aoyama</div>

        <div className={styles.copy}>
          <h2 className={styles.headline}>
            <span className={styles.lead}>I design with</span>
            <span className={styles.statement}>
              Logic and <span className={styles.fun}>Wonder</span>
            </span>
          </h2>

          <div className={styles.experience}>
            <p>
              <span>Currently at</span> <Brand name="Preply" />
            </p>
            <p>
              <span>Previously at</span> <Brand name="Adobe" />{" "}
              <Brand name="WhatsApp" /> <Brand name="Instagram" />
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

function FrogStudies() {
  return (
    <div className={styles.studyGrid}>
      {frogStudies.map(({ id, title, alt }) => {
        const src = `/hero-review/frog-studies/${id}.webp`;
        return (
          <a key={id} className={styles.studyLink} href={src} target="_blank" rel="noreferrer">
            <figure className={styles.study}>
              <div className={styles.studyPaper}>
                <Image
                  src={src}
                  alt={alt}
                  fill
                  unoptimized
                  className={styles.studyImage}
                />
              </div>
              <figcaption>{title} <span aria-hidden="true">↗</span></figcaption>
            </figure>
          </a>
        );
      })}
    </div>
  );
}

export default function HeroReview({
  headlineFontClass,
  initialIllustrations,
}: {
  headlineFontClass: string;
  initialIllustrations: boolean;
}) {
  const [selected, setSelected] = useState<Concept>(concepts[0]);
  const [compareAll, setCompareAll] = useState(false);
  const [showIllustrations, setShowIllustrations] = useState(initialIllustrations);

  function changeView(illustrations: boolean) {
    setShowIllustrations(illustrations);
    const url = new URL(window.location.href);
    if (illustrations) url.searchParams.set("view", "illustrations");
    else url.searchParams.delete("view");
    window.history.replaceState(null, "", url);
  }

  return (
    <main className={`${styles.review} ${headlineFontClass}`}>
      <div className={styles.shell}>
        <header className={styles.topbar}>
          <p className={styles.project}>
            <span className={styles.projectMark} aria-hidden="true">H</span>
            Hiroo Aoyama<span className={styles.projectScope}> / Portfolio</span>
          </p>
          <Link className={styles.currentSite} href="/">
            Current homepage <span aria-hidden="true">↗</span>
          </Link>
        </header>

        <div className={styles.reviewHeading}>
          <h1>{showIllustrations ? "Frog knight studies" : "Homepage hero"}</h1>
          <Liquid
            className={styles.viewSwitch}
            role="group"
            aria-label="Review view"
            blur={3}
            contrast={18}
            fill="#fff"
            shadow="0 1px 4px rgba(36, 34, 28, .12)"
          >
            <Liquid.Item
              effect="move"
              move={{ springiness: .72, wobble: .19, stretch: .24, trail: .33 }}
              radius={18}
            >
              <span
                className={styles.viewIndicator}
                style={{ transform: `translateX(${showIllustrations ? 100 : 0}px)` }}
                aria-hidden="true"
              />
            </Liquid.Item>
            <button type="button" aria-pressed={!showIllustrations} onClick={() => changeView(false)}>
              Hero
            </button>
            <button type="button" aria-pressed={showIllustrations} onClick={() => changeView(true)}>
              Illustration
            </button>
          </Liquid>
        </div>

        {showIllustrations ? <FrogStudies /> : (
          <>
            <div className={styles.choices} role="group" aria-label="Hero options">
              {concepts.map((concept, index) => (
                <button
                  key={concept.id}
                  className={styles.choice}
                  type="button"
                  aria-pressed={!compareAll && selected.id === concept.id}
                  onClick={() => {
                    setSelected(concept);
                    setCompareAll(false);
                  }}
                >
                  <span className={styles.swatch} data-concept={concept.id} aria-hidden="true" />
                  <span className={styles.choiceNumber}>{index + 1}.</span> {concept.name}
                </button>
              ))}
              <button
                className={styles.compareButton}
                type="button"
                aria-pressed={compareAll}
                onClick={() => setCompareAll(!compareAll)}
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M2 3.5h5v9H2zm7 0h5v9H9z" stroke="currentColor" strokeLinejoin="round" />
                </svg>
                Compare all
              </button>
            </div>

            {compareAll ? (
              <div className={styles.comparison}>
                {concepts.map((concept, index) => (
                  <section key={concept.id}>
                    <h2 className={styles.conceptName}>{index + 1}. {concept.name}</h2>
                    <ConceptPreview concept={concept} />
                  </section>
                ))}
              </div>
            ) : (
              <div key={selected.id} className={styles.single}>
                <ConceptPreview concept={selected} />
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
