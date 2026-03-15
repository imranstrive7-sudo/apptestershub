import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Find Android Beta Testers - Google Play Testing",
  description:
    "Find beta testers for your Android app. Share your Google Play testing link and get real feedback from Android developers and users.",
  keywords: ["android beta testers", "google play testing", "android app testing", "APK testers"],
};

export default function AndroidBetaTestersPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 animate-fade-in">
      <div className="text-center space-y-6 mb-16">
        <span className="text-5xl">📱</span>
        <h1 className="text-4xl font-bold text-foreground">
          Find <span className="text-accent">Android Beta Testers</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Share your Google Play testing link or APK and get feedback from real Android users. Our community of developers tests each other&apos;s Android apps.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/new"
            className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-accent-foreground hover:opacity-90"
          >
            Post Your Android App <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="/android-testing"
            className="rounded-xl border border-border px-6 py-3 font-semibold text-foreground hover:bg-muted"
          >
            Browse Android Tests
          </Link>
        </div>
      </div>

      <div className="space-y-8">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold text-foreground mb-3">How Android Testing Works</h2>
          <ol className="space-y-3 text-muted-foreground">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">1</span>
              Post your Google Play internal/closed testing link or APK download URL
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">2</span>
              Community members join your test and install the app
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">3</span>
              Testers provide feedback on bugs, UI, and performance
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-bold">4</span>
              Help test others&apos; apps to earn reputation and get more testers for yours
            </li>
          </ol>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold text-foreground mb-3">Supported Android Testing Links</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Google Play Internal Testing links</li>
            <li>• Google Play Closed Testing links</li>
            <li>• Google Play Open Testing links</li>
            <li>• Direct APK download links</li>
            <li>• Firebase App Distribution links</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
