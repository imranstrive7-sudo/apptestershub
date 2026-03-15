import type { Metadata } from "next";
import Link from "next/link";
import CategoryGrid from "@/components/CategoryGrid";
import { ArrowRight, Heart, Shield, Users, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "App Testing Community - Join Developers & Testers",
  description:
    "Join the app testing community where developers and testers help each other. Exchange beta testing, earn reputation, and build better apps together.",
  keywords: ["app testing community", "beta testing community", "developer community", "tester community"],
};

export default function AppTestingCommunityPage() {
  return (
    <div className="animate-fade-in">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-purple-500/5" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
              The <span className="text-accent">App Testing Community</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A community of developers and testers who help each other build better apps through reciprocal beta testing. Like Reddit, but for beta testing.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-base font-semibold text-accent-foreground hover:opacity-90"
            >
              Join the Community <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <section>
          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">Why Join?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Users, title: "Exchange Testing", desc: "Test other developers' apps and get yours tested in return." },
              { icon: Shield, title: "Quality Feedback", desc: "Reputation system ensures high-quality, actionable feedback." },
              { icon: Zap, title: "Earn Recognition", desc: "Climb the leaderboard, earn badges, and build your tester reputation." },
              { icon: Heart, title: "Help Each Other", desc: "A supportive community where everyone helps everyone succeed." },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-border bg-card p-6 space-y-3">
                <item.icon className="h-8 w-8 text-accent" />
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">Testing Categories</h2>
          <CategoryGrid />
        </section>
      </div>
    </div>
  );
}
