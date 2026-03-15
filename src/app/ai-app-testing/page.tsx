import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";

export const metadata: Metadata = {
  title: "AI App & Tool Beta Testing",
  description:
    "Find and join AI application beta testing requests. Get your AI tool tested by developers.",
};

export default function AiAppTestingPage() {
  return <CategoryPage platform="ai" />;
}
