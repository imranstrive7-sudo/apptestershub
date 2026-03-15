"use client";

import Link from "next/link";
import { LeaderboardEntry } from "@/lib/types";
import { Trophy, Bug, CheckCircle } from "lucide-react";

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  compact?: boolean;
}

export default function LeaderboardTable({ entries, compact = false }: LeaderboardTableProps) {
  const getRankStyle = (index: number) => {
    if (index === 0) return "text-amber-400";
    if (index === 1) return "text-gray-400";
    if (index === 2) return "text-amber-600";
    return "text-muted-foreground";
  };

  const getRankIcon = (index: number) => {
    if (index === 0) return "🥇";
    if (index === 1) return "🥈";
    if (index === 2) return "🥉";
    return `${index + 1}`;
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="p-4 border-b border-border flex items-center gap-2">
        <Trophy className="h-5 w-5 text-accent" />
        <h3 className="font-semibold text-foreground">Top Testers</h3>
      </div>
      <div className="divide-y divide-border">
        {entries.slice(0, compact ? 5 : entries.length).map((entry, index) => (
          <Link
            key={entry.id}
            href={`/profile/${entry.username}`}
            className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
          >
            <span className={`w-8 text-center font-bold ${getRankStyle(index)}`}>
              {getRankIcon(index)}
            </span>
            <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden shrink-0">
              {entry.avatar_url ? (
                <img
                  src={entry.avatar_url}
                  alt={entry.username}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs font-bold text-accent">
                  {entry.username.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{entry.username}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  {entry.apps_tested} tested
                </span>
                {!compact && (
                  <span className="flex items-center gap-1">
                    <Bug className="h-3 w-3" />
                    {entry.bugs_reported} bugs
                  </span>
                )}
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="text-sm font-semibold text-accent">{entry.reputation}</span>
              <p className="text-xs text-muted-foreground">rep</p>
            </div>
          </Link>
        ))}
      </div>
      {compact && (
        <Link
          href="/leaderboard"
          className="block p-3 text-center text-sm text-accent hover:bg-muted/50 transition-colors border-t border-border"
        >
          View full leaderboard →
        </Link>
      )}
    </div>
  );
}
