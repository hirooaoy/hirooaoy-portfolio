"use client";

import PortfolioScribble, { type PageScratchPreset } from "../../components/portfolio-scribble";
import LogicScreen from "../logic-screen";
import PageEntrance, { type PageEntranceVariant } from "./page-entrance";

export function ScratchPreviewScreen({ preset, play }: { preset: PageScratchPreset; play: boolean }) {
  return (
    <PortfolioScribble effect={play ? "draw" : undefined} pagePreset={preset}>
      <LogicScreen />
    </PortfolioScribble>
  );
}

export default function EntrancePreviewScreen({ variant, play }: {
  variant: PageEntranceVariant;
  play: boolean;
}) {
  return (
    <PageEntrance variant={variant} play={play}>
      <LogicScreen />
    </PageEntrance>
  );
}
