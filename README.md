# TestersHub - Beta Testing Community Platform

A modern community-driven platform where developers and testers exchange beta testing feedback. Like Reddit, but for beta testing.

## Tech Stack

- **Frontend:** Next.js 16, React, Tailwind CSS
- **Backend:** Supabase (Auth + PostgreSQL)
- **Authentication:** Google, GitHub, Email/Password
- **Icons:** Lucide React

## Getting Started

### 1. Clone & Install

```bash
cd app-testers-hub
npm install
```

### 2. Set Up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run the SQL schema from `supabase/schema.sql` in the Supabase SQL editor
3. Enable authentication providers:
   - Go to **Authentication → Providers**
   - Enable **Google** (add Client ID & Secret from Google Cloud Console)
   - Enable **GitHub** (add Client ID & Secret from GitHub OAuth Apps)
   - **Email** is enabled by default

### 3. Configure Environment

Update `.env.local` with your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── api/                    # API routes
│   │   ├── posts/              # Posts CRUD
│   │   ├── leaderboard/        # Leaderboard API
│   │   ├── reports/            # Moderation reports
│   │   └── users/              # User profiles
│   ├── auth/callback/          # OAuth callback handler
│   ├── login/                  # Authentication page
│   ├── new/                    # Create testing request
│   ├── post/[slug]/            # Post detail page
│   ├── profile/[username]/     # User profile page
│   ├── search/                 # Search & filters
│   ├── leaderboard/            # Leaderboard page
│   ├── android-testing/        # Android category
│   ├── ios-testing/            # iOS category
│   ├── web-app-testing/        # Web apps category
│   ├── game-testing/           # Games category
│   ├── ai-app-testing/         # AI tools category
│   ├── find-beta-testers/      # SEO landing page
│   ├── android-beta-testers/   # SEO landing page
│   ├── testflight-testers/     # SEO landing page
│   ├── app-testing-community/  # SEO landing page
│   ├── layout.tsx              # Root layout with providers
│   ├── page.tsx                # Homepage
│   └── globals.css             # Global styles
├── components/
│   ├── AuthProvider.tsx        # Auth context & hooks
│   ├── ThemeProvider.tsx       # Dark/light theme
│   ├── Navbar.tsx              # Navigation bar
│   ├── Footer.tsx              # Site footer
│   ├── PostCard.tsx            # Post card component
│   ├── VoteButton.tsx          # Upvote/downvote
│   ├── CommentSection.tsx      # Comments with replies
│   ├── LeaderboardTable.tsx    # Leaderboard display
│   ├── CategoryGrid.tsx        # Category navigation
│   ├── CategoryPage.tsx        # Reusable category layout
│   └── ReportModal.tsx         # Report content modal
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Browser Supabase client
│   │   ├── server.ts           # Server Supabase client
│   │   └── middleware.ts       # Session refresh
│   ├── types.ts                # TypeScript types
│   └── utils.ts                # Utility functions
└── middleware.ts                # Next.js middleware
```

## Database Schema

See `supabase/schema.sql` for the full schema including:

- **profiles** - User profiles with reputation, badges
- **posts** - Testing requests with platform, links, tags
- **comments** - Feedback with bug report flags, replies
- **post_votes / comment_votes** - Voting system
- **test_participations** - Track who joined tests
- **reputation_log** - Reputation change history
- **reports** - Content moderation reports
- **badges / user_badges** - Achievement system

### Reputation System

| Action | Points |
|--------|--------|
| Test an app | +10 |
| Leave useful feedback (bug report) | +20 |
| Post a testing request | -15 |

## Features

- **Homepage** with hero, latest posts, leaderboard, categories
- **Reddit-style posts** with upvotes, comments, and testing links
- **Category pages** for Android, iOS, Web, Games, AI
- **User profiles** with stats, badges, and post history
- **Reputation system** to prevent spam
- **Leaderboard** showing top community testers
- **Search & filters** by platform, popularity, activity
- **Dark/light theme** toggle
- **Responsive design** for mobile, tablet, desktop
- **Moderation** with report system
- **SEO-optimized** landing pages with meta tags
- **OAuth + Email** authentication

## Deployment

Deploy to Vercel:

```bash
npm run build
```

Set environment variables in your deployment platform:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
