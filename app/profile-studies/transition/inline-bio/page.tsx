import type { Metadata } from "next";
import IntroComparison from "../intro-comparison";

export const metadata: Metadata = {
  title: "Hiroo in the bio · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function InlineBioPage() {
  return <IntroComparison gallery="inline-bio" />;
}
