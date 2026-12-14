import type { Metadata } from "next";
import IllustrationComparison from "../illustration-comparison";

export const metadata: Metadata = {
  title: "Ink and Color loading studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function InkAndColorStudies() {
  return <IllustrationComparison mode="ink" />;
}
