import type { Metadata } from "next";
import IllustrationComparison from "./illustration-comparison";

export const metadata: Metadata = {
  title: "Illustration entrance studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function IllustrationStudies() {
  return <IllustrationComparison />;
}
