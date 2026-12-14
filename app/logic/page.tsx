import type { Metadata } from "next";
import LogicScreen from "./logic-screen";

export const metadata: Metadata = {
  title: "About · Hiroo Aoyama",
  description: "About Hiroo Aoyama.",
};

export default function LogicPage() {
  return <LogicScreen fadeIllustration />;
}
