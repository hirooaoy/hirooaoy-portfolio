import type { Metadata } from "next";
import FadeStartComparison from "./fade-start-comparison";

export const metadata: Metadata = {
  title: "Bio fade timing · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function FadeStartPage() {
  return <FadeStartComparison />;
}
