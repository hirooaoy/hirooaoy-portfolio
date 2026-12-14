import type { ComponentProps } from "react";
import styles from "./portfolio-back-link.module.css";
import { PortfolioReturnLink } from "./portfolio-return-transition";

export type PortfolioBackVariant = "outline" | "soft" | "solid" | "sketch" | "tile";

export default function PortfolioBackLink({ variant, label = "Back", onNavigate, animateIn = true }: {
  variant?: PortfolioBackVariant;
  label?: string;
  onNavigate?: ComponentProps<typeof PortfolioReturnLink>["onNavigate"];
  animateIn?: boolean;
}) {
  return (
    <PortfolioReturnLink className={styles.link} data-back-variant={variant} data-animate-in={animateIn} href="/" aria-label={label} onNavigate={onNavigate}>
      <span className={styles.chevron} aria-hidden="true" />
    </PortfolioReturnLink>
  );
}
