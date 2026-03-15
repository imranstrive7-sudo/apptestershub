"use client";

import Link from "next/link";
import { Post } from "@/lib/types";
import { PLATFORM_CONFIG, timeAgo } from "@/lib/utils";
import { ArrowBigUp, MessageSquare, Users, ExternalLink } from "lucide-react";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const platform = PLATFORM_CONFIG[post.platform];

  return (
    <div className="group rounded-xl border border-border bg-card p-5 hover:border-accent/50 transition-all duration-200 hover:shadow-lg hover:shadow-accent/5">
      <div className="flex gap-4">
        {/* Vote column */}
        <div className="hidden sm:flex flex-col items-center gap-1 pt-1">
          <button className="rounded-md p-1 text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors">
            <ArrowBigUp className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-foreground">{post.upvotes}</span>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium border ${platform.color}`}
            >
              {platform.icon} {platform.label}
            </span>
            {post.status === "open" ? (
              <span className="inline-flex items-center rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success border border-success/20">
                Open
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                Closed
              </span>
            )}
          </div>

          <Link href={`/post/${post.slug}`}>
            <h3 className="text-lg font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-2">
              {post.title}
            </h3>
          </Link>

          <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
            {post.description}
          </p>

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Meta row */}
          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
            <Link
              href={`/profile/${post.author?.username}`}
              className="flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <div className="h-5 w-5 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden">
                {post.author?.avatar_url ? (
                  <img
                    src={post.author.avatar_url}
                    alt={post.author.username}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-[10px] font-bold text-accent">
                    {post.author?.username?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              {post.author?.username}
            </Link>
            <span>{timeAgo(post.created_at)}</span>
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              {post.comment_count}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {post.tester_count} testers
            </span>
            <a
              href={post.testing_link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-accent hover:underline ml-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Test
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
