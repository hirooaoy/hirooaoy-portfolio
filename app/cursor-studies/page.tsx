import type { Metadata } from "next";
import CursorStudies from "./cursor-studies";

export const metadata: Metadata = {
  title: "Tap cursor studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default async function CursorStudiesPage({
  searchParams,
}: {
  searchParams: Promise<{ round?: string | string[] }>;
}) {
  const requestedRound = (await searchParams).round;
  const round = requestedRound === "1" || requestedRound === "2" || requestedRound === "3" ? requestedRound : "4";
  return <CursorStudies key={round} round={round} />;
}
