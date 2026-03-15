import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";

export const metadata: Metadata = {
  title: "Game Beta Testing",
  description:
    "Find and join game beta testing requests. Get your game tested by real gamers and help test other games.",
};

export default function GameTestingPage() {
  return <CategoryPage platform="game" />;
}
