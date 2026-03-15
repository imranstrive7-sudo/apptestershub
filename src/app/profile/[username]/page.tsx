"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { Profile, Post, UserBadge } from "@/lib/types";
import PostCard from "@/components/PostCard";
import {
  User,
  Trophy,
  Bug,
  CheckCircle,
  Star,
  Globe,
  Calendar,
  Edit3,
} from "lucide-react";
import { timeAgo } from "@/lib/utils";

export default function ProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { user, profile: currentProfile, refreshProfile } = useAuth();
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [editing, setEditing] = useState(false);
  const [editBio, setEditBio] = useState("");
  const [editWebsite, setEditWebsite] = useState("");
  const [loading, setLoading] = useState(true);

  const isOwnProfile = user?.id === profile?.id;

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("username", username)
        .single();

      if (profileData) {
        setProfile(profileData);
        setEditBio(profileData.bio || "");
        setEditWebsite(profileData.website || "");

        const [postsRes, badgesRes] = await Promise.all([
          supabase
            .from("posts")
            .select("*, author:profiles(*)")
            .eq("author_id", profileData.id)
            .order("created_at", { ascending: false })
            .limit(10),
          supabase
            .from("user_badges")
            .select("*, badge:badges(*)")
            .eq("user_id", profileData.id),
        ]);

        setPosts(postsRes.data || []);
        setBadges(badgesRes.data || []);
      }
      setLoading(false);
    };
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const saveProfile = async () => {
    if (!user) return;
    await supabase
      .from("profiles")
      .update({
        bio: editBio.trim() || null,
        website: editWebsite.trim() || null,
      })
      .eq("id", user.id);

    setProfile((p) => (p ? { ...p, bio: editBio.trim(), website: editWebsite.trim() } : p));
    setEditing(false);
    refreshProfile();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 bg-muted rounded-full" />
            <div className="space-y-2">
              <div className="h-6 w-40 bg-muted rounded" />
              <div className="h-4 w-24 bg-muted rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-foreground mb-2">User not found</h2>
          <Link href="/" className="text-accent hover:underline">Go home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 animate-fade-in">
      {/* Profile Header */}
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="h-20 w-20 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden shrink-0">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.username} className="h-full w-full object-cover" />
            ) : (
              <User className="h-10 w-10 text-accent" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">{profile.username}</h1>
                {profile.full_name && (
                  <p className="text-muted-foreground">{profile.full_name}</p>
                )}
              </div>
              {isOwnProfile && !editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit
                </button>
              )}
            </div>

            {editing ? (
              <div className="mt-4 space-y-3">
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={3}
                  className="w-full rounded-lg border border-border bg-muted p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none resize-none"
                />
                <input
                  type="url"
                  value={editWebsite}
                  onChange={(e) => setEditWebsite(e.target.value)}
                  placeholder="https://yourwebsite.com"
                  className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={saveProfile}
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="rounded-lg border border-border px-4 py-2 text-sm text-muted-foreground hover:bg-muted"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                {profile.bio && (
                  <p className="mt-2 text-sm text-foreground/80">{profile.bio}</p>
                )}
                <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                  {profile.website && (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-accent hover:underline"
                    >
                      <Globe className="h-4 w-4" />
                      Website
                    </a>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Joined {timeAgo(profile.created_at)}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: CheckCircle, label: "Apps Tested", value: profile.apps_tested, color: "text-success" },
            { icon: Bug, label: "Bugs Reported", value: profile.bugs_reported, color: "text-destructive" },
            { icon: Trophy, label: "Reputation", value: profile.reputation, color: "text-accent" },
            { icon: Star, label: "Posts", value: posts.length, color: "text-amber-400" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-muted/50 p-4 text-center"
            >
              <stat.icon className={`h-5 w-5 mx-auto mb-1 ${stat.color}`} />
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-foreground mb-3">Badges</h3>
            <div className="flex flex-wrap gap-2">
              {badges.map((ub) => (
                <div
                  key={ub.id}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1"
                  title={ub.badge?.description}
                >
                  <span>{ub.badge?.icon}</span>
                  <span className="text-xs font-medium text-foreground">{ub.badge?.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* User's Posts */}
      <div className="mt-8">
        <h2 className="text-xl font-bold text-foreground mb-4">Testing Requests</h2>
        {posts.length > 0 ? (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <p className="text-muted-foreground">No testing requests yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
