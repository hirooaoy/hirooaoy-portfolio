import type { Metadata } from "next";
import WarmthComparison from "./warmth-comparison";

export const metadata: Metadata = {
  title: "Warmth · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function WarmthPage() {
  return <WarmthComparison />;
}
