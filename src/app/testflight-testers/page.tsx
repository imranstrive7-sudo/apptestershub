import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Find TestFlight Testers for Your iOS App",
  description:
    "Find beta testers for your iOS app via Apple TestFlight. Share your TestFlight link and get real feedback from iOS developers.",
  keywords: ["testflight testers", "ios beta testing", "apple testflight", "ios app testers"],
};

export default function TestFlightTestersPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 animate-fade-in">
      <div className="text-center space-y-6 mb-16">
        <span className="text-5xl">🍎</span>
        <h1 className="text-4xl font-bold text-foreground">
          Find <span className="text-accent">TestFlight Testers</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Share your Apple TestFlight link and get real iOS users to test your app. Our community of developers exchange beta testing feedback.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/new"
            className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-accent-foreground hover:opacity-90"
          >
            Post Your iOS App <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="/ios-testing"
            className="rounded-xl border border-border px-6 py-3 font-semibold text-foreground hover:bg-muted"
          >
            Browse iOS Tests
          </Link>
        </div>
      </div>

      <div className="space-y-8">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold text-foreground mb-3">How TestFlight Testing Works</h2>
          <ol className="space-y-3 text-muted-foreground">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">1</span>
              Create a public TestFlight link in App Store Connect
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">2</span>
              Post your TestFlight link on TestersHub with app details
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">3</span>
              iOS developers join and install via TestFlight
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">4</span>
              Get detailed feedback on crashes, UI issues, and UX improvements
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
