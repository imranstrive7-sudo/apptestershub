"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Post, LeaderboardEntry } from "@/lib/types";
import PostCard from "@/components/PostCard";
import CategoryGrid from "@/components/CategoryGrid";
import LeaderboardTable from "@/components/LeaderboardTable";
import { ArrowRight, Zap, Users, Shield, Sparkles } from "lucide-react";

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const [postsRes, leadersRes] = await Promise.all([
        supabase
          .from("posts")
          .select("*, author:profiles(*)")
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(6),
        supabase
          .from("profiles")
          .select("id, username, avatar_url, reputation, apps_tested, bugs_reported")
          .order("reputation", { ascending: false })
          .limit(5),
      ]);
      setPosts(postsRes.data || []);
      setLeaders(leadersRes.data || []);
      setLoading(false);
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-purple-500/5" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/5 px-4 py-1.5 text-sm text-accent">
              <Sparkles className="h-4 w-4" />
              Community-driven beta testing platform
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground">
              Find testers for your app.{" "}
              <span className="text-accent">Help test other apps.</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              Share your beta testing links, get real feedback from real developers,
              and help others test their apps. The community where everyone wins.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/new"
                className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-base font-semibold text-accent-foreground hover:opacity-90 transition-opacity animate-pulse-glow"
              >
                Share Your App
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/android-testing"
                className="flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-base font-semibold text-foreground hover:bg-muted transition-colors"
              >
                Browse Tests
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-4 max-w-xl mx-auto">
            {[
              { icon: Zap, label: "Active Tests", value: `${posts.length}+` },
              { icon: Users, label: "Community Testers", value: `${leaders.length}+` },
              { icon: Shield, label: "Spam Protected", value: "100%" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <stat.icon className="h-6 w-6 text-accent mx-auto mb-2" />
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* Categories */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Browse by Category</h2>
          </div>
          <CategoryGrid />
        </section>

        {/* Latest Testing Requests + Leaderboard */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground">Latest Testing Requests</h2>
              <Link
                href="/search"
                className="text-sm text-accent hover:underline flex items-center gap-1"
              >
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-border bg-card p-5 animate-pulse"
                  >
                    <div className="h-4 w-24 bg-muted rounded mb-3" />
                    <div className="h-6 w-3/4 bg-muted rounded mb-2" />
                    <div className="h-4 w-full bg-muted rounded" />
                  </div>
                ))}
              </div>
            ) : posts.length > 0 ? (
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-card p-12 text-center">
                <p className="text-muted-foreground mb-4">
                  No testing requests yet. Be the first!
                </p>
                <Link
                  href="/new"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
                >
                  Create a Post
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <LeaderboardTable entries={leaders} compact />

            {/* Join Community CTA */}
            <div className="rounded-xl border border-accent/30 bg-accent/5 p-6 text-center space-y-4">
              <h3 className="text-lg font-bold text-foreground">Join the Community</h3>
              <p className="text-sm text-muted-foreground">
                Test apps, earn reputation, and get your own apps tested by real developers.
              </p>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90 transition-opacity"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-8">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                step: "1",
                title: "Share Your App",
                desc: "Post your beta testing link with details about what feedback you need.",
              },
              {
                step: "2",
                title: "Test Other Apps",
                desc: "Browse tests, try apps, and leave helpful feedback to earn reputation.",
              },
              {
                step: "3",
                title: "Get Tested Back",
                desc: "As you help others, developers will test your app in return.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-border bg-card p-6 space-y-3"
              >
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-foreground font-bold">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
