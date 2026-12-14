import type { Metadata } from "next";
import IntroComparison from "../intro-comparison";

export const metadata: Metadata = {
  title: "Shorter intros · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function ShorterIntrosPage() {
  return <IntroComparison gallery="shorter" />;
}
