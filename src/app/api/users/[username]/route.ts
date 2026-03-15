import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (error || !profile) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const [postsRes, badgesRes] = await Promise.all([
    supabase
      .from("posts")
      .select("id, title, slug, platform, upvotes, comment_count, tester_count, created_at")
      .eq("author_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("user_badges")
      .select("*, badge:badges(*)")
      .eq("user_id", profile.id),
  ]);

  return NextResponse.json({
    profile,
    posts: postsRes.data || [],
    badges: badgesRes.data || [],
  });
}
