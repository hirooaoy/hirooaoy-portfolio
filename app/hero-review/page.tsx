import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import HeroReview from "./hero-review";

const openHeadline = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-open-headline",
});

export const metadata: Metadata = {
  title: "Homepage hero review · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default async function HeroReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const { view } = await searchParams;

  return (
    <HeroReview
      headlineFontClass={openHeadline.variable}
      initialIllustrations={view === "illustrations"}
    />
  );
}
