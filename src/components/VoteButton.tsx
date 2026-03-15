"use client";

import { useState } from "react";
import { ArrowBigUp, ArrowBigDown } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";

interface VoteButtonProps {
  type: "post" | "comment";
  targetId: string;
  initialVotes: number;
  userVote?: 1 | -1 | null;
}

export default function VoteButton({ type, targetId, initialVotes, userVote = null }: VoteButtonProps) {
  const { user } = useAuth();
  const [votes, setVotes] = useState(initialVotes);
  const [currentVote, setCurrentVote] = useState<1 | -1 | null>(userVote);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const vote = async (value: 1 | -1) => {
    if (!user || loading) return;
    setLoading(true);

    const table = type === "post" ? "post_votes" : "comment_votes";
    const idKey = type === "post" ? "post_id" : "comment_id";

    try {
      if (currentVote === value) {
        // Remove vote
        await supabase.from(table).delete().match({ [idKey]: targetId, user_id: user.id });
        setVotes((v) => v - value);
        setCurrentVote(null);
      } else if (currentVote) {
        // Change vote
        await supabase.from(table).update({ value }).match({ [idKey]: targetId, user_id: user.id });
        setVotes((v) => v - currentVote + value);
        setCurrentVote(value);
      } else {
        // New vote
        await supabase.from(table).insert({ [idKey]: targetId, user_id: user.id, value });
        setVotes((v) => v + value);
        setCurrentVote(value);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        onClick={() => vote(1)}
        disabled={!user || loading}
        className={`rounded-md p-1 transition-colors ${
          currentVote === 1
            ? "text-accent bg-accent/10"
            : "text-muted-foreground hover:text-accent hover:bg-accent/10"
        } disabled:opacity-50`}
      >
        <ArrowBigUp className="h-6 w-6" />
      </button>
      <span className={`text-sm font-bold ${currentVote ? "text-accent" : "text-foreground"}`}>
        {votes}
      </span>
      <button
        onClick={() => vote(-1)}
        disabled={!user || loading}
        className={`rounded-md p-1 transition-colors ${
          currentVote === -1
            ? "text-destructive bg-destructive/10"
            : "text-muted-foreground hover:text-destructive hover:bg-destructive/10"
        } disabled:opacity-50`}
      >
        <ArrowBigDown className="h-6 w-6" />
      </button>
    </div>
  );
}
