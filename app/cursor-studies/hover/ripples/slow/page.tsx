import type { Metadata } from "next";
import HoverStudies from "../../hover-studies";

export const metadata: Metadata = {
  title: "Slow ripple variations · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function SlowRippleStudiesPage() {
  return <HoverStudies study="slow" />;
}
