import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";

export const metadata: Metadata = {
  title: "Web App Beta Testing",
  description:
    "Find and join web application beta testing requests. Get your web app tested by real users.",
};

export default function WebAppTestingPage() {
  return <CategoryPage platform="web" />;
}
