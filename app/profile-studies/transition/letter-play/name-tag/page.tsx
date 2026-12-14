import type { Metadata } from "next";
import NameTagComparison from "./name-tag-comparison";

export const metadata: Metadata = {
  title: "Name-tag endings · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function NameTagEndingsPage() {
  return <NameTagComparison />;
}
