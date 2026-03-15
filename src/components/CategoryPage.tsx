"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Post, Platform } from "@/lib/types";
import { PLATFORM_CONFIG } from "@/lib/utils";
import PostCard from "@/components/PostCard";

interface CategoryPageProps {
  platform: Platform;
}

export default function CategoryPage({ platform }: CategoryPageProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"recent" | "popular" | "testers">("recent");
  const supabase = createClient();
  const config = PLATFORM_CONFIG[platform];

  useEffect(() => {
    const fetchPosts = async () => {
      let query = supabase
        .from("posts")
        .select("*, author:profiles(*)")
        .eq("platform", platform)
        .eq("status", "open");

      if (sortBy === "recent") query = query.order("created_at", { ascending: false });
      else if (sortBy === "popular") query = query.order("upvotes", { ascending: false });
      else query = query.order("tester_count", { ascending: false });

      const { data } = await query.limit(20);
      setPosts(data || []);
      setLoading(false);
    };
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platform, sortBy]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-3xl">{config.icon}</span>
          <h1 className="text-3xl font-bold text-foreground">{config.label} Testing</h1>
        </div>
        <p className="text-muted-foreground">
          Browse and join {config.label.toLowerCase()} beta testing requests from the community
        </p>
      </div>

      {/* Sort */}
      <div className="flex items-center gap-2 mb-6">
        {(["recent", "popular", "testers"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSortBy(s)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              sortBy === s
                ? "bg-accent text-accent-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {s === "recent" ? "Recent" : s === "popular" ? "Most Popular" : "Most Testers"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-border bg-card p-5 animate-pulse">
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
            No {config.label.toLowerCase()} testing requests yet.
          </p>
          <a
            href="/new"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
          >
            Be the first to post
          </a>
        </div>
      )}
    </div>
  );
}
