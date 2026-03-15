"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Flag, X } from "lucide-react";

interface ReportModalProps {
  type: "post" | "comment";
  targetId: string;
  onClose: () => void;
}

export default function ReportModal({ type, targetId, onClose }: ReportModalProps) {
  const { user } = useAuth();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const supabase = createClient();

  const reasons = [
    "Spam or misleading",
    "Inappropriate content",
    "Broken or malicious link",
    "Not a real app/test",
    "Harassment",
    "Other",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !reason || submitting) return;
    setSubmitting(true);

    await supabase.from("reports").insert({
      reporter_id: user.id,
      [type === "post" ? "post_id" : "comment_id"]: targetId,
      reason,
      details: details.trim() || null,
    });

    setSubmitted(true);
    setSubmitting(false);
    setTimeout(onClose, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Flag className="h-5 w-5 text-destructive" />
            Report {type === "post" ? "Post" : "Comment"}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 text-center">
            <p className="text-success font-medium">Report submitted. Thank you!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Reason
              </label>
              <div className="space-y-2">
                {reasons.map((r) => (
                  <label key={r} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="reason"
                      value={r}
                      checked={reason === r}
                      onChange={() => setReason(r)}
                      className="text-accent focus:ring-accent"
                    />
                    <span className="text-sm text-foreground">{r}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">
                Additional details (optional)
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={3}
                className="w-full rounded-lg border border-border bg-muted p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none resize-none"
                placeholder="Provide more context..."
              />
            </div>

            <button
              type="submit"
              disabled={!reason || submitting}
              className="w-full rounded-lg bg-destructive px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Report"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
