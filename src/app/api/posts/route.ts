import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);

  const platform = searchParams.get("platform");
  const sort = searchParams.get("sort") || "recent";
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
  const offset = parseInt(searchParams.get("offset") || "0");
  const q = searchParams.get("q");

  let query = supabase
    .from("posts")
    .select("*, author:profiles(id, username, avatar_url, reputation)", { count: "exact" })
    .eq("status", "open");

  if (platform && ["android", "ios", "web", "game", "ai"].includes(platform)) {
    query = query.eq("platform", platform);
  }

  if (q) {
    query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  }

  if (sort === "popular") query = query.order("upvotes", { ascending: false });
  else if (sort === "testers") query = query.order("tester_count", { ascending: false });
  else if (sort === "active") query = query.order("comment_count", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data, count, limit, offset });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, platform, testing_link, description, requirements, feedback_requested, screenshots, tags, slug } = body;

  if (!title || !platform || !testing_link || !description || !slug) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("posts")
    .insert({
      author_id: user.id,
      title,
      slug,
      platform,
      testing_link,
      description,
      requirements: requirements || null,
      feedback_requested: feedback_requested || null,
      screenshots: screenshots || [],
      tags: tags || [],
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}
