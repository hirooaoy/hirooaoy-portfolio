import type { Metadata } from "next";
import EntranceComparison from "./entrance-comparison";

export const metadata: Metadata = {
  title: "About entrance studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function EntranceStudies() {
  return <EntranceComparison />;
}
