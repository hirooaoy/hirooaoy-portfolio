import type { Metadata } from "next";
import IntroComparison from "../intro-comparison";

export const metadata: Metadata = {
  title: "Squish studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function LetterPlayPage() {
  return <IntroComparison gallery="letter-play" />;
}
