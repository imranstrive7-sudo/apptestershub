import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Users, Zap, Shield, CheckCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Find Beta Testers for Your App",
  description:
    "Find real beta testers for your mobile app, web app, or game. Share your testing link and get genuine feedback from developers and testers.",
  keywords: ["find beta testers", "app testers", "beta testing", "mobile app testing"],
};

export default function FindBetaTestersPage() {
  return (
    <div className="animate-fade-in">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-purple-500/5" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
              Find <span className="text-accent">Beta Testers</span> for Your App
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Stop struggling to find testers. Share your Google Play testing link, TestFlight URL, or web app beta and get real feedback from a community of developers who test each other&apos;s apps.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/new"
                className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-base font-semibold text-accent-foreground hover:opacity-90"
              >
                Post Your App <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-border bg-card px-6 py-3 text-base font-semibold text-foreground hover:bg-muted"
              >
                Join Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Users, title: "Real Testers", desc: "Get feedback from actual developers and power users, not bots." },
            { icon: Zap, title: "Fast Results", desc: "Post your testing link and start getting testers within hours." },
            { icon: Shield, title: "Anti-Spam", desc: "Reputation system ensures only serious testers participate." },
            { icon: CheckCircle, title: "Free to Use", desc: "No payment needed. Test others' apps to earn posting credits." },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-border bg-card p-6 space-y-3">
              <item.icon className="h-8 w-8 text-accent" />
              <h3 className="font-semibold text-foreground">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </section>

        <section className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Supported Platforms</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 max-w-2xl mx-auto">
            {[
              { icon: "📱", label: "Android", href: "/android-testing" },
              { icon: "🍎", label: "iOS / TestFlight", href: "/ios-testing" },
              { icon: "🌐", label: "Web Apps", href: "/web-app-testing" },
              { icon: "🎮", label: "Games", href: "/game-testing" },
              { icon: "🤖", label: "AI Tools", href: "/ai-app-testing" },
            ].map((p) => (
              <Link
                key={p.label}
                href={p.href}
                className="rounded-xl border border-border bg-card p-4 hover:border-accent/50 transition-colors text-center"
              >
                <span className="text-2xl block mb-2">{p.icon}</span>
                <span className="text-sm font-medium text-foreground">{p.label}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
