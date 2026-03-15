import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";

export const metadata: Metadata = {
  title: "Android Beta Testing",
  description:
    "Find and join Android beta testing requests. Get your Android app tested by real users and help test other Android apps.",
};

export default function AndroidTestingPage() {
  return <CategoryPage platform="android" />;
}
