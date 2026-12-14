import type { Metadata } from "next";
import IntroComparison from "./intro-comparison";

export const metadata: Metadata = {
  title: "Double Back studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function IntroTransitionStudies() {
  return <IntroComparison />;
}
