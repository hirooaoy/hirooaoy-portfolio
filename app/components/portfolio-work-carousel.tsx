"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, type KeyboardEvent } from "react";
import { featuredWork } from "./portfolio-featured-work";
import styles from "./portfolio-work-carousel.module.css";

const work = [
  ...featuredWork,
  { title: "Adobe Acrobat", subtitle: "Redesign", href: "/adobe-acrobat-redesign", image: "/adobe-acrobat-redesign-1.jpg" },
  { title: "Stampbook", href: "/stampbook", image: "/stampbook.png" },
  { title: "Zenni Opticals", href: "/zenni-opticals", image: "/zenni-image-1.png" },
  { title: "Goodnight Journal", href: "/goodnight-journal", image: "/goodnight-image-1.jpg" },
] as const;

export default function PortfolioWorkCarousel() {
  const headingId = useId();

  function scrollTo(row: HTMLUListElement, left: number) {
    row.scrollTo({
      left,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function move(row: HTMLUListElement, direction: -1 | 1) {
    const cards = Array.from(row.children) as HTMLElement[];
    const first = cards[0].offsetLeft;
    const offsets = cards.map((card) => card.offsetLeft - first);
    const limit = row.scrollWidth - row.clientWidth;
    const current = row.scrollLeft;
    const target = direction === 1
      ? Math.min(offsets.find((offset) => offset > current + 3) ?? limit, limit)
      : offsets.reverse().find((offset) => offset < current - 3) ?? 0;
    scrollTo(row, target);
  }

  function handleKeys(event: KeyboardEvent<HTMLUListElement>) {
    const row = event.currentTarget;
    if (event.target !== row) return;
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        event.preventDefault();
        move(row, event.key === "ArrowLeft" ? -1 : 1);
        break;
      case "Home":
      case "End":
        event.preventDefault();
        scrollTo(row, event.key === "Home" ? 0 : row.scrollWidth - row.clientWidth);
        break;
    }
  }

  return (
    <section className={styles.work} aria-labelledby={headingId} data-work-carousel>
      <h2 id={headingId} className="sr-only">Selected work</h2>
      <ul
        className={styles.track}
        role="list"
        aria-label="Work projects"
        tabIndex={0}
        onKeyDown={handleKeys}
      >
        {work.map((project, index) => (
          <li key={project.href} className={styles.slide}>
            <Link
              className={styles.project}
              href={project.href}
              prefetch={false}
              aria-label={"subtitle" in project ? `${project.title} · ${project.subtitle}` : project.title}
            >
              <span className={styles.artwork}>
                <Image
                  src={project.image}
                  alt=""
                  fill
                  sizes="(min-width: 1440px) 416px, (min-width: 720px) 30vw, (min-width: 520px) 400px, 80vw"
                  loading={index < 3 ? "eager" : "lazy"}
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
