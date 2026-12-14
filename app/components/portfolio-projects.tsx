"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { featuredWork } from "./portfolio-featured-work";
import headline from "./portfolio-headline.module.css";
import { PortfolioReturnLink } from "./portfolio-return-transition";
import styles from "./portfolio-projects.module.css";

export type ProjectVariant = "fan" | "filmstrip" | "bubbles" | "clothesline" | "accordion";
export type ProjectReveal = { variant: ProjectVariant; preview?: boolean; onReplay?: () => void };

function Clothesline() {
  return (
    <svg className={styles.cord} viewBox="0 0 320 40" fill="none" aria-hidden="true">
      <path d="M3 5 Q159 64 317 5" stroke="currentColor" strokeWidth="1.35" pathLength="1" />
      <circle cx="3" cy="5" r="2.5" fill="currentColor" />
      <circle cx="317" cy="5" r="2.5" fill="currentColor" />
    </svg>
  );
}

export default function PortfolioProjects({ variant, preview, onReplay }: ProjectReveal) {
  const root = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLSpanElement>(null);
  const leaveTimer = useRef<number>(undefined);
  const trayId = useId();
  const [active, setActive] = useState<"hover" | "focus" | "tap">();
  const open = preview ?? Boolean(active);

  useEffect(() => {
    if (!active) return;

    function dismiss(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setActive(undefined);
    }

    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (root.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
      setActive(undefined);
    }

    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      window.clearTimeout(leaveTimer.current);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [active]);

  return (
    <span
      ref={root}
      className={`${headline.word} ${styles.projects}`}
      data-projects={variant}
      data-projects-open={open || undefined}
      data-preview={preview !== undefined || undefined}
      data-hovered={open || undefined}
      onPointerEnter={(event) => {
        window.clearTimeout(leaveTimer.current);
        if (preview === undefined && event.pointerType !== "touch" && !event.buttons) setActive("hover");
      }}
      onPointerLeave={(event) => {
        if (active !== "hover") return;
        // A diagonal path to an outer print can briefly cross the side of the word.
        const word = event.currentTarget.getBoundingClientRect();
        const besideWord = event.clientY >= word.top && event.clientY <= word.bottom
          && event.clientX >= word.left - 20 && event.clientX <= word.right + 20;
        if (besideWord) leaveTimer.current = window.setTimeout(() => setActive(undefined), 150);
        else setActive(undefined);
      }}
      onFocus={(event) => {
        if (preview === undefined && event.target.matches(":focus-visible")) setActive("focus");
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(undefined);
      }}
    >
      <span
        ref={trigger}
        role="button"
        tabIndex={0}
        data-intro-word
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={trayId}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") onReplay?.();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          if (!event.repeat) event.currentTarget.click();
        }}
        onClick={() => {
          if (onReplay) return onReplay();
          if (active === "focus") root.current?.querySelector("a")?.focus();
          else if (active !== "hover") setActive(active ? undefined : "tap");
        }}
      >design</span>
      <span className={styles.tray} id={trayId} role="group" aria-label="Selected projects" inert={!open}>
        {variant === "clothesline" && <Clothesline />}
        <span className={styles.collection}>
          {featuredWork.map((project) => (
            <PortfolioReturnLink
              key={project.href}
              className={styles.project}
              href={project.href}
              prefetch={false}
              aria-label={project.title}
            >
              <span className={styles.print}>
                <span className={styles.frame}>
                  <span className={styles.art}>
                    <span className={styles.screen}>
                      <Image
                        src={"detail" in project ? project.detail : project.image}
                        alt=""
                        width={960}
                        height={562}
                        sizes="560px"
                        loading="eager"
                        draggable={false}
                      />
                    </span>
                  </span>
                </span>
                <span aria-hidden="true" className={styles.name} data-name={project.title} />
              </span>
            </PortfolioReturnLink>
          ))}
        </span>
      </span>
    </span>
  );
}
