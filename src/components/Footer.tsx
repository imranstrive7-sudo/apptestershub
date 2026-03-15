import Link from "next/link";
import { PLATFORM_CONFIG } from "@/lib/utils";
import { Platform } from "@/lib/types";

export default function Footer() {
  const categories = Object.entries(PLATFORM_CONFIG) as [Platform, typeof PLATFORM_CONFIG[Platform]][];

  return (
    <footer className="border-t border-border bg-card mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-accent-foreground font-bold text-lg">
                T
              </div>
              <span className="font-bold text-lg text-foreground">TestersHub</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              The community where developers and testers help each other build better apps through beta testing exchange.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Categories</h3>
            <ul className="space-y-2">
              {categories.map(([key, config]) => (
                <li key={key}>
                  <Link
                    href={`/${config.slug}`}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {config.icon} {config.label} Testing
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Community</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/leaderboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Leaderboard
                </Link>
              </li>
              <li>
                <Link href="/find-beta-testers" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Find Beta Testers
                </Link>
              </li>
              <li>
                <Link href="/app-testing-community" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Testing Community
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold text-foreground mb-4">Resources</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/android-beta-testers" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Android Beta Testers
                </Link>
              </li>
              <li>
                <Link href="/testflight-testers" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  TestFlight Testers
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} TestersHub. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
