import { Platform } from "./types";

export const PLATFORM_CONFIG: Record<
  Platform,
  { label: string; color: string; icon: string; slug: string }
> = {
  android: {
    label: "Android",
    color: "bg-green-500/10 text-green-400 border-green-500/20",
    icon: "📱",
    slug: "android-testing",
  },
  ios: {
    label: "iOS",
    color: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    icon: "🍎",
    slug: "ios-testing",
  },
  web: {
    label: "Web App",
    color: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    icon: "🌐",
    slug: "web-app-testing",
  },
  game: {
    label: "Game",
    color: "bg-red-500/10 text-red-400 border-red-500/20",
    icon: "🎮",
    slug: "game-testing",
  },
  ai: {
    label: "AI Tool",
    color: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    icon: "🤖",
    slug: "ai-app-testing",
  },
};

export const REPUTATION_ACTIONS = {
  TEST_APP: { action: "test_app", points: 10, label: "Tested an app" },
  USEFUL_FEEDBACK: {
    action: "useful_feedback",
    points: 20,
    label: "Left useful feedback",
  },
  POST_REQUEST: {
    action: "post_request",
    points: -15,
    label: "Posted a testing request",
  },
} as const;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function timeAgo(date: string): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 30) return `${diffDay}d ago`;
  return past.toLocaleDateString();
}

export function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}
