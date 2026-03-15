-- =============================================
-- App Testers Hub - Supabase Database Schema
-- =============================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- =============================================
-- PROFILES
-- =============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  full_name text,
  avatar_url text,
  bio text,
  website text,
  reputation integer default 0 not null,
  apps_tested integer default 0 not null,
  bugs_reported integer default 0 not null,
  role text default 'user' check (role in ('user', 'moderator', 'admin')) not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- =============================================
-- POSTS (Testing Requests)
-- =============================================
create type platform_type as enum ('android', 'ios', 'web', 'game', 'ai');

create table public.posts (
  id uuid default uuid_generate_v4() primary key,
  author_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  slug text unique not null,
  platform platform_type not null,
  testing_link text not null,
  description text not null,
  requirements text,
  feedback_requested text,
  screenshots text[] default '{}',
  tags text[] default '{}',
  upvotes integer default 0 not null,
  comment_count integer default 0 not null,
  tester_count integer default 0 not null,
  status text default 'open' check (status in ('open', 'closed', 'removed')) not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- =============================================
-- COMMENTS
-- =============================================
create table public.comments (
  id uuid default uuid_generate_v4() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  author_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  is_bug_report boolean default false not null,
  parent_id uuid references public.comments(id) on delete cascade,
  upvotes integer default 0 not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- =============================================
-- VOTES (Posts & Comments)
-- =============================================
create table public.post_votes (
  id uuid default uuid_generate_v4() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  value integer check (value in (1, -1)) not null,
  created_at timestamptz default now() not null,
  unique(post_id, user_id)
);

create table public.comment_votes (
  id uuid default uuid_generate_v4() primary key,
  comment_id uuid references public.comments(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  value integer check (value in (1, -1)) not null,
  created_at timestamptz default now() not null,
  unique(comment_id, user_id)
);

-- =============================================
-- TEST PARTICIPATIONS
-- =============================================
create table public.test_participations (
  id uuid default uuid_generate_v4() primary key,
  post_id uuid references public.posts(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  status text default 'joined' check (status in ('joined', 'testing', 'completed')) not null,
  created_at timestamptz default now() not null,
  unique(post_id, user_id)
);

-- =============================================
-- REPUTATION LOG
-- =============================================
create table public.reputation_log (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  action text not null,
  points integer not null,
  reference_id uuid,
  created_at timestamptz default now() not null
);

-- =============================================
-- REPORTS (Moderation)
-- =============================================
create table public.reports (
  id uuid default uuid_generate_v4() primary key,
  reporter_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  reason text not null,
  details text,
  status text default 'pending' check (status in ('pending', 'reviewed', 'resolved', 'dismissed')) not null,
  created_at timestamptz default now() not null,
  check (post_id is not null or comment_id is not null)
);

-- =============================================
-- BADGES
-- =============================================
create table public.badges (
  id uuid default uuid_generate_v4() primary key,
  name text unique not null,
  description text not null,
  icon text not null,
  requirement_type text not null,
  requirement_value integer not null
);

create table public.user_badges (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  badge_id uuid references public.badges(id) on delete cascade not null,
  awarded_at timestamptz default now() not null,
  unique(user_id, badge_id)
);

-- =============================================
-- INDEXES
-- =============================================
create index idx_posts_author on public.posts(author_id);
create index idx_posts_platform on public.posts(platform);
create index idx_posts_status on public.posts(status);
create index idx_posts_created on public.posts(created_at desc);
create index idx_posts_slug on public.posts(slug);
create index idx_comments_post on public.comments(post_id);
create index idx_comments_author on public.comments(author_id);
create index idx_test_participations_post on public.test_participations(post_id);
create index idx_test_participations_user on public.test_participations(user_id);
create index idx_reputation_log_user on public.reputation_log(user_id);
create index idx_reports_status on public.reports(status);
create index idx_profiles_reputation on public.profiles(reputation desc);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

-- Profiles
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Posts
alter table public.posts enable row level security;

create policy "Posts are viewable by everyone"
  on public.posts for select using (status != 'removed' or auth.uid() = author_id);

create policy "Authenticated users can create posts"
  on public.posts for insert with check (auth.uid() = author_id);

create policy "Users can update own posts"
  on public.posts for update using (auth.uid() = author_id);

create policy "Users can delete own posts"
  on public.posts for delete using (auth.uid() = author_id);

-- Comments
alter table public.comments enable row level security;

create policy "Comments are viewable by everyone"
  on public.comments for select using (true);

create policy "Authenticated users can create comments"
  on public.comments for insert with check (auth.uid() = author_id);

create policy "Users can update own comments"
  on public.comments for update using (auth.uid() = author_id);

create policy "Users can delete own comments"
  on public.comments for delete using (auth.uid() = author_id);

-- Post Votes
alter table public.post_votes enable row level security;

create policy "Votes are viewable by everyone"
  on public.post_votes for select using (true);

create policy "Authenticated users can vote"
  on public.post_votes for insert with check (auth.uid() = user_id);

create policy "Users can update own votes"
  on public.post_votes for update using (auth.uid() = user_id);

create policy "Users can delete own votes"
  on public.post_votes for delete using (auth.uid() = user_id);

-- Comment Votes
alter table public.comment_votes enable row level security;

create policy "Comment votes viewable by everyone"
  on public.comment_votes for select using (true);

create policy "Authenticated users can vote on comments"
  on public.comment_votes for insert with check (auth.uid() = user_id);

create policy "Users can update own comment votes"
  on public.comment_votes for update using (auth.uid() = user_id);

create policy "Users can delete own comment votes"
  on public.comment_votes for delete using (auth.uid() = user_id);

-- Test Participations
alter table public.test_participations enable row level security;

create policy "Participations are viewable by everyone"
  on public.test_participations for select using (true);

create policy "Authenticated users can join tests"
  on public.test_participations for insert with check (auth.uid() = user_id);

create policy "Users can update own participation"
  on public.test_participations for update using (auth.uid() = user_id);

-- Reputation Log
alter table public.reputation_log enable row level security;

create policy "Users can view own reputation log"
  on public.reputation_log for select using (auth.uid() = user_id);

create policy "System can insert reputation log"
  on public.reputation_log for insert with check (auth.uid() = user_id);

-- Reports
alter table public.reports enable row level security;

create policy "Users can view own reports"
  on public.reports for select using (auth.uid() = reporter_id);

create policy "Authenticated users can create reports"
  on public.reports for insert with check (auth.uid() = reporter_id);

-- Badges
alter table public.badges enable row level security;

create policy "Badges are viewable by everyone"
  on public.badges for select using (true);

-- User Badges
alter table public.user_badges enable row level security;

create policy "User badges are viewable by everyone"
  on public.user_badges for select using (true);

-- =============================================
-- FUNCTIONS
-- =============================================

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'user_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Update post upvote count
create or replace function public.update_post_votes()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.posts set upvotes = upvotes + NEW.value where id = NEW.post_id;
  elsif TG_OP = 'DELETE' then
    update public.posts set upvotes = upvotes - OLD.value where id = OLD.post_id;
  elsif TG_OP = 'UPDATE' then
    update public.posts set upvotes = upvotes - OLD.value + NEW.value where id = NEW.post_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$ language plpgsql security definer;

create trigger on_post_vote_change
  after insert or update or delete on public.post_votes
  for each row execute procedure public.update_post_votes();

-- Update comment upvote count
create or replace function public.update_comment_votes()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.comments set upvotes = upvotes + NEW.value where id = NEW.comment_id;
  elsif TG_OP = 'DELETE' then
    update public.comments set upvotes = upvotes - OLD.value where id = OLD.comment_id;
  elsif TG_OP = 'UPDATE' then
    update public.comments set upvotes = upvotes - OLD.value + NEW.value where id = NEW.comment_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$ language plpgsql security definer;

create trigger on_comment_vote_change
  after insert or update or delete on public.comment_votes
  for each row execute procedure public.update_comment_votes();

-- Update post comment count
create or replace function public.update_comment_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.posts set comment_count = comment_count + 1 where id = NEW.post_id;
  elsif TG_OP = 'DELETE' then
    update public.posts set comment_count = comment_count - 1 where id = OLD.post_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$ language plpgsql security definer;

create trigger on_comment_change
  after insert or delete on public.comments
  for each row execute procedure public.update_comment_count();

-- Update tester count
create or replace function public.update_tester_count()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.posts set tester_count = tester_count + 1 where id = NEW.post_id;
  elsif TG_OP = 'DELETE' then
    update public.posts set tester_count = tester_count - 1 where id = OLD.post_id;
  end if;
  return coalesce(NEW, OLD);
end;
$$ language plpgsql security definer;

create trigger on_participation_change
  after insert or delete on public.test_participations
  for each row execute procedure public.update_tester_count();

-- =============================================
-- SEED DATA: Badges
-- =============================================
insert into public.badges (name, description, icon, requirement_type, requirement_value) values
  ('First Test', 'Tested your first app', '🧪', 'apps_tested', 1),
  ('Bug Hunter', 'Reported 5 bugs', '🐛', 'bugs_reported', 5),
  ('Quality Tester', 'Tested 10 apps', '⭐', 'apps_tested', 10),
  ('Super Tester', 'Tested 50 apps', '🏆', 'apps_tested', 50),
  ('Bug Slayer', 'Reported 25 bugs', '🗡️', 'bugs_reported', 25),
  ('Community Hero', 'Reached 500 reputation', '🦸', 'reputation', 500),
  ('Legend', 'Reached 1000 reputation', '👑', 'reputation', 1000);
