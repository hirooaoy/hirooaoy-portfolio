import type { Metadata } from "next";
import ProfileComparison from "./profile-comparison";

export const metadata: Metadata = {
  title: "Profile hover studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function ProfileStudies() {
  return <ProfileComparison />;
}
