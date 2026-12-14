import type { Metadata } from "next";
import DoorGallery from "./door-gallery";

export const metadata: Metadata = {
  title: "Ink door drawings · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function DoorDrawingsPage() {
  return <DoorGallery />;
}
