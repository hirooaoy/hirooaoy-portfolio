import type { Metadata } from "next";
import PortfolioDoorStudy from "../components/portfolio-door-study";

export const metadata: Metadata = {
  title: "Door sketch studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function DoorStudiesPage() {
  return <PortfolioDoorStudy />;
}
