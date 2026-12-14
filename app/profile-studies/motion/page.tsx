import type { Metadata } from "next";
import ProfileComparison from "../profile-comparison";

export const metadata: Metadata = {
  title: "Profile entrance studies · Hiroo Aoyama",
  robots: { index: false, follow: false },
};

export default function ProfileMotionStudies() {
  return <ProfileComparison mode="motion" />;
}
