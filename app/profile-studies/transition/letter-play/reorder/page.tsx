import type { Metadata } from "next";
import ReorderComparison from "./reorder-comparison";

export const metadata: Metadata = {
  title: "Letter exchanges · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function LetterExchangesPage() {
  return <ReorderComparison />;
}
