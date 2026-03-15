"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Post, Platform } from "@/lib/types";
import { PLATFORM_CONFIG } from "@/lib/utils";
import PostCard from "@/components/PostCard";
import { Search, SlidersHorizontal, X } from "lucide-react";

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformFilter, setPlatformFilter] = useState<Platform | "all">("all");
  const [sortBy, setSortBy] = useState<"recent" | "popular" | "testers" | "active">("recent");
  const [showFilters, setShowFilters] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      let queryBuilder = supabase
        .from("posts")
        .select("*, author:profiles(*)")
        .eq("status", "open");

      if (platformFilter !== "all") {
        queryBuilder = queryBuilder.eq("platform", platformFilter);
      }

      if (query.trim()) {
        queryBuilder = queryBuilder.or(
          `title.ilike.%${query}%,description.ilike.%${query}%,tags.cs.{${query.toLowerCase()}}`
        );
      }

      if (sortBy === "recent") queryBuilder = queryBuilder.order("created_at", { ascending: false });
      else if (sortBy === "popular") queryBuilder = queryBuilder.order("upvotes", { ascending: false });
      else if (sortBy === "testers") queryBuilder = queryBuilder.order("tester_count", { ascending: false });
      else queryBuilder = queryBuilder.order("comment_count", { ascending: false });

      const { data } = await queryBuilder.limit(30);
      setPosts(data || []);
      setLoading(false);
    };
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, platformFilter, sortBy]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-6">Search & Browse</h1>

      {/* Search bar */}
      <div className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, description, or tags..."
            className="w-full rounded-xl border border-border bg-muted pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`rounded-xl border px-4 py-3 text-sm transition-colors ${
            showFilters
              ? "border-accent bg-accent/10 text-accent"
              : "border-border bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="rounded-xl border border-border bg-card p-4 mb-6 space-y-4 animate-fade-in">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Platform</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setPlatformFilter("all")}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  platformFilter === "all"
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                All
              </button>
              {(Object.entries(PLATFORM_CONFIG) as [Platform, (typeof PLATFORM_CONFIG)[Platform]][]).map(
                ([key, config]) => (
                  <button
                    key={key}
                    onClick={() => setPlatformFilter(key)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      platformFilter === key
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {config.icon} {config.label}
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Sort by</label>
            <div className="flex flex-wrap gap-2">
              {([
                { key: "recent", label: "Recent" },
                { key: "popular", label: "Most Popular" },
                { key: "testers", label: "Most Testers Needed" },
                { key: "active", label: "Most Active" },
              ] as const).map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setSortBy(key)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    sortBy === key
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Results */}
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
        <>
          <p className="text-sm text-muted-foreground mb-4">
            {posts.length} result{posts.length !== 1 ? "s" : ""} found
          </p>
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-foreground font-medium mb-2">No results found</p>
          <p className="text-sm text-muted-foreground">
            Try a different search term or adjust your filters.
          </p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-8">
          <div className="h-8 w-48 bg-muted rounded mb-6 animate-pulse" />
          <div className="h-12 bg-muted rounded-xl mb-6 animate-pulse" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
