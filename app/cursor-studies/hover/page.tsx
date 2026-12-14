import type { Metadata } from "next";
import HoverStudies from "./hover-studies";

export const metadata: Metadata = {
  title: "Clickable cursor studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function HoverStudiesPage() {
  return <HoverStudies />;
}
