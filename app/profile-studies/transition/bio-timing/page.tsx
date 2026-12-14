import type { Metadata } from "next";
import IntroComparison from "../intro-comparison";

export const metadata: Metadata = {
  title: "Greeting timing · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function BioTimingPage() {
  return <IntroComparison gallery="bio-timing" />;
}
