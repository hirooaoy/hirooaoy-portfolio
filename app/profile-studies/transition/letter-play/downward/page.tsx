import type { Metadata } from "next";
import IntroComparison from "../../intro-comparison";

export const metadata: Metadata = {
  title: "Downward fades · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function DownwardFadesPage() {
  return <IntroComparison gallery="downward" />;
}
