import type { Metadata } from "next";
import IntroComparison from "../intro-comparison";

export const metadata: Metadata = {
  title: "Hiroo endings · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function HirooEndingsPage() {
  return <IntroComparison gallery="name-endings" />;
}
