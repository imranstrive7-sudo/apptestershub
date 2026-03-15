export type Platform = "android" | "ios" | "web" | "game" | "ai";

export interface Profile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  website: string | null;
  reputation: number;
  apps_tested: number;
  bugs_reported: number;
  role: "user" | "moderator" | "admin";
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  title: string;
  slug: string;
  platform: Platform;
  testing_link: string;
  description: string;
  requirements: string | null;
  feedback_requested: string | null;
  screenshots: string[];
  tags: string[];
  upvotes: number;
  comment_count: number;
  tester_count: number;
  status: "open" | "closed" | "removed";
  created_at: string;
  updated_at: string;
  author?: Profile;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  is_bug_report: boolean;
  parent_id: string | null;
  upvotes: number;
  created_at: string;
  updated_at: string;
  author?: Profile;
  replies?: Comment[];
}

export interface PostVote {
  id: string;
  post_id: string;
  user_id: string;
  value: 1 | -1;
  created_at: string;
}

export interface CommentVote {
  id: string;
  comment_id: string;
  user_id: string;
  value: 1 | -1;
  created_at: string;
}

export interface TestParticipation {
  id: string;
  post_id: string;
  user_id: string;
  status: "joined" | "testing" | "completed";
  created_at: string;
}

export interface ReputationLog {
  id: string;
  user_id: string;
  action: string;
  points: number;
  reference_id: string | null;
  created_at: string;
}

export interface Report {
  id: string;
  reporter_id: string;
  post_id: string | null;
  comment_id: string | null;
  reason: string;
  details: string | null;
  status: "pending" | "reviewed" | "resolved" | "dismissed";
  created_at: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement_type: string;
  requirement_value: number;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  awarded_at: string;
  badge?: Badge;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  avatar_url: string | null;
  reputation: number;
  apps_tested: number;
  bugs_reported: number;
}
