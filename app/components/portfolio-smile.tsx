import type { CSSProperties } from "react";
import styles from "./portfolio-headline.module.css";

const strokes = [
  { path: "M110 19 C114 10 125 8 134 12 C142 16 144 29 138 35 C132 42 120 41 113 35 C108 31 107 24 111 17", width: 2.85, start: 0, duration: 0.59 },
  { path: "M118 21 L118.6 23", width: 3.1, start: 0.42, duration: 0.19 },
  { path: "M131 19 L131.4 21", width: 3.1, start: 0.51, duration: 0.19 },
  { path: "M117 29 Q124 35 134 26", width: 2.5, start: 0.63, duration: 0.37 },
];

export default function PortfolioSmile() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={styles.smile}
      viewBox="0 0 120 54"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {strokes.map((stroke) => (
        <path
          key={stroke.path}
          className={styles.smileStroke}
          d={stroke.path}
          pathLength="1"
          strokeWidth={stroke.width}
          style={{
            "--mark-start": stroke.start,
            "--mark-duration": stroke.duration,
          } as CSSProperties}
        />
      ))}
    </svg>
  );
}
