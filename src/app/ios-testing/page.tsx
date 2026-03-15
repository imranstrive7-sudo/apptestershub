import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";

export const metadata: Metadata = {
  title: "iOS Beta Testing & TestFlight",
  description:
    "Find and join iOS beta testing requests via TestFlight. Get your iOS app tested by real users.",
};

export default function IosTestingPage() {
  return <CategoryPage platform="ios" />;
}
