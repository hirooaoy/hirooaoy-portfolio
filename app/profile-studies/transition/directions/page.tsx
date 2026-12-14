import type { Metadata } from "next";
import IntroComparison from "../intro-comparison";

export const metadata: Metadata = {
  title: "Intro directions · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function IntroDirectionsPage() {
  return <IntroComparison gallery="directions" />;
}
