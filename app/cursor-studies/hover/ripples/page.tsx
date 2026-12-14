import type { Metadata } from "next";
import HoverStudies from "../hover-studies";

export const metadata: Metadata = {
  title: "Cursor hover ripples · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function CursorRippleStudiesPage() {
  return <HoverStudies study="ripples" />;
}
