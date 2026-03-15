"use client";

import { useState } from "react";
import { Comment } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/utils";
import VoteButton from "@/components/VoteButton";
import { MessageSquare, Bug, Flag, Send } from "lucide-react";

interface CommentSectionProps {
  postId: string;
  initialComments: Comment[];
}

export default function CommentSection({ postId, initialComments }: CommentSectionProps) {
  const { user, profile } = useAuth();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [content, setContent] = useState("");
  const [isBugReport, setIsBugReport] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const supabase = createClient();

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !content.trim() || submitting) return;
    setSubmitting(true);

    const { data, error } = await supabase
      .from("comments")
      .insert({
        post_id: postId,
        author_id: user.id,
        content: content.trim(),
        is_bug_report: isBugReport,
      })
      .select("*, author:profiles(*)")
      .single();

    if (!error && data) {
      setComments([data, ...comments]);
      setContent("");
      setIsBugReport(false);

      // Award reputation for feedback
      if (isBugReport) {
        await supabase.from("reputation_log").insert({
          user_id: user.id,
          action: "useful_feedback",
          points: 20,
          reference_id: data.id,
        });
        await supabase.rpc("increment_reputation", { user_id: user.id, amount: 20 });
        await supabase
          .from("profiles")
          .update({ bugs_reported: (profile?.bugs_reported || 0) + 1 })
          .eq("id", user.id);
      }
    }
    setSubmitting(false);
  };

  const submitReply = async (parentId: string) => {
    if (!user || !replyContent.trim() || submitting) return;
    setSubmitting(true);

    const { data, error } = await supabase
      .from("comments")
      .insert({
        post_id: postId,
        author_id: user.id,
        content: replyContent.trim(),
        parent_id: parentId,
      })
      .select("*, author:profiles(*)")
      .single();

    if (!error && data) {
      setComments((prev) =>
        prev.map((c) =>
          c.id === parentId
            ? { ...c, replies: [...(c.replies || []), data] }
            : c
        )
      );
      setReplyTo(null);
      setReplyContent("");
    }
    setSubmitting(false);
  };

  const topLevelComments = comments.filter((c) => !c.parent_id);
  const replies = comments.filter((c) => c.parent_id);
  topLevelComments.forEach((c) => {
    c.replies = replies.filter((r) => r.parent_id === c.id);
  });

  return (
    <div className="space-y-6">
      <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
        <MessageSquare className="h-5 w-5" />
        Comments ({comments.length})
      </h3>

      {/* Comment form */}
      {user ? (
        <form onSubmit={submitComment} className="space-y-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your feedback, report bugs, or ask questions..."
            rows={3}
            className="w-full rounded-xl border border-border bg-muted p-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent resize-none"
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isBugReport}
                onChange={(e) => setIsBugReport(e.target.checked)}
                className="rounded border-border text-accent focus:ring-accent"
              />
              <Bug className="h-4 w-4 text-destructive" />
              <span className="text-sm text-muted-foreground">Bug report (+20 rep)</span>
            </label>
            <button
              type="submit"
              disabled={!content.trim() || submitting}
              className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Comment
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-border bg-muted/50 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            <a href="/login" className="text-accent hover:underline">Sign in</a> to leave feedback
          </p>
        </div>
      )}

      {/* Comments list */}
      <div className="space-y-4">
        {topLevelComments.map((comment) => (
          <div key={comment.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex gap-3">
              <VoteButton type="comment" targetId={comment.id} initialVotes={comment.upvotes} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden">
                    {comment.author?.avatar_url ? (
                      <img src={comment.author.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[10px] font-bold text-accent">
                        {comment.author?.username?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {comment.author?.username}
                  </span>
                  <span className="text-xs text-muted-foreground">{timeAgo(comment.created_at)}</span>
                  {comment.is_bug_report && (
                    <span className="flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive border border-destructive/20">
                      <Bug className="h-3 w-3" />
                      Bug Report
                    </span>
                  )}
                </div>
                <p className="text-sm text-foreground whitespace-pre-wrap">{comment.content}</p>
                <div className="mt-2 flex items-center gap-3">
                  <button
                    onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Reply
                  </button>
                  <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors">
                    <Flag className="h-3.5 w-3.5" />
                    Report
                  </button>
                </div>

                {/* Reply form */}
                {replyTo === comment.id && user && (
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="Write a reply..."
                      className="flex-1 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                    />
                    <button
                      onClick={() => submitReply(comment.id)}
                      disabled={!replyContent.trim() || submitting}
                      className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50"
                    >
                      Reply
                    </button>
                  </div>
                )}

                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="mt-3 space-y-3 pl-4 border-l-2 border-border">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="pt-3">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="h-5 w-5 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden">
                            {reply.author?.avatar_url ? (
                              <img src={reply.author.avatar_url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <span className="text-[9px] font-bold text-accent">
                                {reply.author?.username?.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-medium text-foreground">{reply.author?.username}</span>
                          <span className="text-xs text-muted-foreground">{timeAgo(reply.created_at)}</span>
                        </div>
                        <p className="text-sm text-foreground">{reply.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
