"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { Post, Comment } from "@/lib/types";
import { PLATFORM_CONFIG, timeAgo } from "@/lib/utils";
import VoteButton from "@/components/VoteButton";
import CommentSection from "@/components/CommentSection";
import ReportModal from "@/components/ReportModal";
import {
  ExternalLink,
  Users,
  Clock,
  Monitor,
  MessageSquare,
  Flag,
  CheckCircle,
  Share2,
} from "lucide-react";

export default function PostPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { user, profile } = useAuth();
  const supabase = createClient();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [joined, setJoined] = useState(false);
  const [joining, setJoining] = useState(false);
  const [userVote, setUserVote] = useState<1 | -1 | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      const { data: postData } = await supabase
        .from("posts")
        .select("*, author:profiles(*)")
        .eq("slug", slug)
        .single();

      if (postData) {
        setPost(postData);

        const [commentsRes, participationRes, voteRes] = await Promise.all([
          supabase
            .from("comments")
            .select("*, author:profiles(*)")
            .eq("post_id", postData.id)
            .order("created_at", { ascending: false }),
          user
            ? supabase
                .from("test_participations")
                .select("id")
                .eq("post_id", postData.id)
                .eq("user_id", user.id)
                .maybeSingle()
            : Promise.resolve({ data: null }),
          user
            ? supabase
                .from("post_votes")
                .select("value")
                .eq("post_id", postData.id)
                .eq("user_id", user.id)
                .maybeSingle()
            : Promise.resolve({ data: null }),
        ]);

        setComments(commentsRes.data || []);
        setJoined(!!participationRes.data);
        setUserVote(voteRes.data?.value ?? null);
      }
      setLoading(false);
    };
    fetchPost();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, user]);

  const joinTest = async () => {
    if (!user || !post || joining || joined) return;
    setJoining(true);

    await supabase.from("test_participations").insert({
      post_id: post.id,
      user_id: user.id,
    });

    // Award reputation for testing
    await supabase.from("reputation_log").insert({
      user_id: user.id,
      action: "test_app",
      points: 10,
      reference_id: post.id,
    });
    await supabase
      .from("profiles")
      .update({
        reputation: (profile?.reputation || 0) + 10,
        apps_tested: (profile?.apps_tested || 0) + 1,
      })
      .eq("id", user.id);

    setJoined(true);
    setPost({ ...post, tester_count: post.tester_count + 1 });
    setJoining(false);
  };

  const sharePost = () => {
    if (navigator.share) {
      navigator.share({ title: post?.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-3/4 bg-muted rounded" />
          <div className="h-4 w-1/4 bg-muted rounded" />
          <div className="h-40 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-foreground mb-2">Post not found</h2>
          <Link href="/" className="text-accent hover:underline">Go home</Link>
        </div>
      </div>
    );
  }

  const platform = PLATFORM_CONFIG[post.platform];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
      <div className="flex gap-6">
        {/* Vote column */}
        <div className="hidden sm:block pt-2">
          <VoteButton type="post" targetId={post.id} initialVotes={post.upvotes} userVote={userVote} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium border ${platform.color}`}>
                {platform.icon} {platform.label}
              </span>
              {post.status === "open" ? (
                <span className="inline-flex items-center rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success border border-success/20">
                  Open for Testing
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  Closed
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{post.title}</h1>

            <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
              <Link
                href={`/profile/${post.author?.username}`}
                className="flex items-center gap-2 hover:text-foreground transition-colors"
              >
                <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden">
                  {post.author?.avatar_url ? (
                    <img src={post.author.avatar_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-[10px] font-bold text-accent">
                      {post.author?.username?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                {post.author?.username}
              </Link>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {timeAgo(post.created_at)}
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {post.tester_count} testers
              </span>
              <span className="flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                {post.comment_count} comments
              </span>
            </div>
          </div>

          {/* Testing Link & Join */}
          <div className="rounded-xl border border-accent/30 bg-accent/5 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground mb-1">Testing Link</p>
              <a
                href={post.testing_link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-accent hover:underline break-all flex items-center gap-1"
              >
                {post.testing_link}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
            {user && post.author_id !== user.id && (
              <button
                onClick={joinTest}
                disabled={joined || joining}
                className={`shrink-0 flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all ${
                  joined
                    ? "bg-success/10 text-success border border-success/20"
                    : "bg-accent text-accent-foreground hover:opacity-90"
                }`}
              >
                {joined ? (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Joined (+10 rep)
                  </>
                ) : joining ? (
                  "Joining..."
                ) : (
                  <>
                    <Users className="h-4 w-4" />
                    Join Test (+10 rep)
                  </>
                )}
              </button>
            )}
          </div>

          {/* Description */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Description</h2>
            <div className="prose prose-sm max-w-none text-foreground/80 whitespace-pre-wrap">
              {post.description}
            </div>
          </div>

          {/* Requirements */}
          {post.requirements && (
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground mb-2">
                <Monitor className="h-5 w-5" />
                Requirements
              </h2>
              <p className="text-sm text-foreground/80">{post.requirements}</p>
            </div>
          )}

          {/* Feedback Requested */}
          {post.feedback_requested && (
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-2">
                Feedback Requested
              </h2>
              <div className="rounded-lg border border-border bg-muted/50 p-4 text-sm text-foreground/80 whitespace-pre-wrap">
                {post.feedback_requested}
              </div>
            </div>
          )}

          {/* Screenshots */}
          {post.screenshots.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-foreground mb-3">Screenshots</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {post.screenshots.map((url, i) => (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-border overflow-hidden hover:border-accent/50 transition-colors"
                  >
                    <img src={url} alt={`Screenshot ${i + 1}`} className="w-full h-48 object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  className="rounded-lg bg-muted px-3 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2 border-t border-border">
            <button
              onClick={sharePost}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
            {user && (
              <button
                onClick={() => setShowReport(true)}
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
              >
                <Flag className="h-4 w-4" />
                Report
              </button>
            )}
            {/* Mobile vote */}
            <div className="sm:hidden ml-auto">
              <VoteButton type="post" targetId={post.id} initialVotes={post.upvotes} userVote={userVote} />
            </div>
          </div>

          {/* Comments */}
          <CommentSection postId={post.id} initialComments={comments} />
        </div>
      </div>

      {showReport && (
        <ReportModal type="post" targetId={post.id} onClose={() => setShowReport(false)} />
      )}
    </div>
  );
}
