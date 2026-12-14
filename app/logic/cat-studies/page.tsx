import type { Metadata } from "next";
import CatStudies from "./cat-studies";

export const metadata: Metadata = {
  title: "How the cat follows the scroll · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function CatStudiesPage() {
  return <CatStudies />;
}
