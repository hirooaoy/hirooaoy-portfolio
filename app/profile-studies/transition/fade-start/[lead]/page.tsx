import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { homeInlineBioTiming } from "../../../../components/portfolio-inline-bio-timings";
import PortfolioLanding from "../../../../components/portfolio-landing";
import { fadeStartOptions } from "../fade-start-options";

export const metadata: Metadata = {
  title: "Bio fade preview · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default async function FadeStartPreview({ params, searchParams }: {
  params: Promise<{ lead: string }>;
  searchParams: Promise<{ play?: string }>;
}) {
  const [{ lead }, { play }] = await Promise.all([params, searchParams]);
  const leadTime = fadeStartOptions.find(option => String(option) === lead);
  if (leadTime === undefined) notFound();

  return (
    <PortfolioLanding
      inlineBioTiming={{ ...homeInlineBioTiming, revealAfterGlide: -leadTime }}
      autoPlayIntro={play === "1"}
    />
  );
}
