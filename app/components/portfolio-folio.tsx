"use client";

import { IM_Fell_English, Kalam } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import type { PortfolioWord } from "./portfolio-headline";
import styles from "./portfolio-folio.module.css";

const display = IM_Fell_English({ weight: "400", subsets: ["latin"], variable: "--folio-display" });
const handwriting = Kalam({ weight: "400", subsets: ["latin"], variable: "--folio-hand" });

const layouts = {
  "bare-ink": "Bare ink",
  "chapter-rule": "Chapter rule",
  "margin-notes": "Margin notes",
  "open-spread": "Open spread",
  frontispiece: "Frontispiece",
  "wide-title": "Wide title",
  "running-text": "Running text",
  "ruled-notes": "Ruled notes",
  "corner-marks": "Corner marks",
  "side-index": "Side index",
} as const;

type FolioLayout = keyof typeof layouts;

const portfolioProjects = {
  Logic: [
    {
      title: "Adobe Acrobat",
      href: "/adobe-acrobat",
      subtitle: "New ways to learn from a PDF",
      details: ["Podcasts and flashcards", "An AI conversation model", "A shared framework for new formats"],
      overview: [
        "People come to Acrobat to make sense of long documents, from textbooks to business reports. What if the same PDF could become a conversation, a podcast, or something you could study with?",
        "I led the design framework for these new formats, including the conversation model, how people find them, and how they move between them.",
      ],
    },
    {
      title: "WhatsApp Payments",
      href: "/whatsapp-payments",
      subtitle: "A better way to sell inside a chat",
      details: ["Small businesses in Brazil", "Research with sellers", "Tools for selling in WhatsApp"],
      overview: [
        "In Brazil, many small businesses already speak to their customers on WhatsApp. We went in exploring a new wallet and found that sellers needed help with more of the work around a sale.",
        "I helped steer the project toward tools that fit the way these businesses already sell.",
      ],
    },
    {
      title: "Zenni Opticals",
      href: "/zenni-opticals",
      subtitle: "Finding the right pair from home",
      details: ["Mobile eyewear shopping", "Virtual try-on", "App store feedback"],
      overview: [
        "I explored what made Zenni’s app useful to people who came back to shop for glasses, including ways to make trying on frames easier.",
        "The app also gave the team a way to learn quickly. We made app store feedback part of how we decided what to improve next.",
      ],
    },
  ],
  Wonder: [
    {
      title: "Instagram Live",
      href: "/instagram-live",
      subtitle: "A little more magic in a live show",
      details: ["Live creators and their fans", "Support during a broadcast", "Moments of recognition"],
      overview: [
        "Instagram Live gives creators and fans a place to share a moment. We explored how fans could support creators during a broadcast and feel appreciated for it.",
        "My work focused on what made these moments feel special and how creators could acknowledge support during a live show.",
      ],
    },
    {
      title: "Stampbook",
      href: "/stampbook",
      subtitle: "Little stamps for places worth remembering",
      details: ["Inspired by Japanese station stamps", "A collection of places you’ve been", "Designed and built as a personal project"],
      overview: [
        "At train stations in Japan, you can collect little stamps as a record of the places you visit. I wanted to bring that small ritual into a digital stampbook.",
        "I designed and built it as a way to collect moments and remember where I’ve been.",
      ],
    },
    {
      title: "Goodnight Journal",
      href: "/goodnight-journal",
      subtitle: "A few quiet minutes before sleep",
      details: ["A nightly writing ritual", "A dark, quiet interface", "A short breathing exercise"],
      overview: [
        "I had trouble keeping a paper journal, so I made a small mobile journal that fit into my bedtime routine.",
        "A darker screen, a short breathing exercise, and a simple writing space made it easier to slow down and reflect.",
      ],
    },
  ],
} satisfies Record<PortfolioWord, { title: string; href: string; subtitle: string; details: string[]; overview: string[] }[]>;

function InkRule({ book = false }: { book?: boolean }) {
  return <span aria-hidden="true" className={styles.rule}>{book ? <span className={styles.bookMark} /> : <span>✦</span>}</span>;
}

export default function PortfolioFolio({ word }: { word: PortfolioWord }) {
  const id = useId();
  const [selection, setSelection] = useState<Record<PortfolioWord, number>>({ Logic: 0, Wonder: 0 });
  const [layout, setLayout] = useState<FolioLayout>("bare-ink");
  const chapters = portfolioProjects[word];
  const project = chapters[selection[word]];

  return (
    <div className={`${styles.folio} ${display.variable} ${handwriting.variable}`} data-layout={layout}>
      <div className={styles.toolbar}>
        <nav className={styles.contents} aria-label={`${word} project chapters`}>
          {chapters.map(({ title, href }, index) => (
            <button
              key={href}
              type="button"
              aria-current={index === selection[word] ? "true" : undefined}
              aria-controls={`${id}-chapter`}
              onClick={() => setSelection((current) => ({ ...current, [word]: index }))}
            >
              {title}
            </button>
          ))}
        </nav>
        <label className={styles.layoutChoice}>
          Layout
          <select value={layout} onChange={(event) => setLayout(event.target.value as FolioLayout)}>
            {Object.entries(layouts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      <article className={styles.manuscript} id={`${id}-chapter`} aria-labelledby={`${id}-title`}>
        <header className={styles.title}>
          <h2 id={`${id}-title`}>{project.title}</h2>
          <InkRule book />
          <p>{project.subtitle}</p>
        </header>

        <figure className={styles.illustration}>
          <Image
            src="/book-studies/guide.png"
            alt="Hiroo’s original ink character in a cape with a flag"
            width={740}
            height={868}
            sizes="(max-width: 620px) 35vw, 340px"
          />
        </figure>

        <section className={styles.notes} aria-labelledby={`${id}-notes`}>
          <h3 id={`${id}-notes`}>Inside the project</h3>
          <InkRule />
          <ul>{project.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
        </section>

        <section className={styles.overview} aria-labelledby={`${id}-overview`}>
          <h3 id={`${id}-overview`}>Overview</h3>
          <InkRule />
          {project.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <Link href={project.href}>Read the full case study <span aria-hidden="true">↗</span></Link>
        </section>
      </article>
    </div>
  );
}
