"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { LeaderboardEntry } from "@/lib/types";
import LeaderboardTable from "@/components/LeaderboardTable";
import { Trophy } from "lucide-react";

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<"all" | "month" | "week">("all");
  const supabase = createClient();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("profiles")
        .select("id, username, avatar_url, reputation, apps_tested, bugs_reported")
        .order("reputation", { ascending: false })
        .limit(50);

      setLeaders(data || []);
      setLoading(false);
    };
    fetchLeaderboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-fade-in">
      <div className="mb-8 text-center">
        <Trophy className="h-12 w-12 text-accent mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-foreground">Leaderboard</h1>
        <p className="mt-2 text-muted-foreground">
          Top testers in the community ranked by reputation
        </p>
      </div>

      {/* Period filter */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {(["all", "month", "week"] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              period === p
                ? "bg-accent text-accent-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {p === "all" ? "All Time" : p === "month" ? "This Month" : "This Week"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-xl border border-border bg-card p-8">
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-8 w-8 bg-muted rounded-full" />
                <div className="h-4 flex-1 bg-muted rounded" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <LeaderboardTable entries={leaders} />
      )}
    </div>
  );
}
