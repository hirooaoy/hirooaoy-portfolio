"use client";

import { type PointerEvent, useState } from "react";
import type { HoverStudy } from "./studies";
import styles from "./hover-scene.module.css";

type Mode = "logic" | "fun";

export default function HoverScene({ study, compact = false }: { study: HoverStudy; compact?: boolean }) {
  const [hovered, setHovered] = useState<Mode | null>(null);
  const [held, setHeld] = useState<Mode | null>(null);
  const mode = hovered ?? held;
  const Heading = compact ? "div" : "h1";

  function hover(event: PointerEvent, next: Mode | null) {
    if (event.pointerType !== "touch") setHovered(next);
  }

  function word(wordMode: Mode, label: string) {
    return (
      <button
        type="button"
        className={styles.word}
        aria-pressed={held === wordMode}
        onPointerEnter={(event) => hover(event, wordMode)}
        onPointerLeave={(event) => hover(event, null)}
        onClick={(event) => {
          if (event.detail === 0) setHovered(null);
          setHeld((previous) => previous === wordMode ? null : wordMode);
        }}
      >
        <span>{label}</span>
      </button>
    );
  }

  return (
    <div
      className={styles.stage}
      data-compact={compact || undefined}
      data-design={study.id}
      data-tone={mode ?? "rest"}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setHovered(null);
          setHeld(null);
        }
      }}
    >
      <Heading className={styles.headline}>
        <span className={styles.copy}>I design with</span>{" "}
        {word("logic", "Logic")}{" "}
        <span className={styles.copy}>and</span>{" "}
        {word("fun", "Wonder")}
      </Heading>
      <div className={`${styles.composition} ${styles.logic}`} aria-hidden="true">
        <span>I design with</span>{" "}
        <span className={styles.feature}>Logic</span>{" "}
        <span>and Wonder</span>
      </div>
      <div className={`${styles.composition} ${styles.fun}`} aria-hidden="true">
        <span>I design with Logic</span>{" "}
        <span>and</span>{" "}
        <span className={styles.feature}>Wonder</span>
      </div>
    </div>
  );
}
