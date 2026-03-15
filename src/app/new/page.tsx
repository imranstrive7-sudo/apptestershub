"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { Platform } from "@/lib/types";
import { PLATFORM_CONFIG, slugify } from "@/lib/utils";
import { Send, Image as ImageIcon, X, AlertCircle } from "lucide-react";

export default function NewPostPage() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<Platform>("android");
  const [testingLink, setTestingLink] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [feedbackRequested, setFeedbackRequested] = useState("");
  const [tags, setTags] = useState("");
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const canPost = (profile?.reputation ?? 0) >= 0;

  const addScreenshot = () => {
    if (screenshotUrl.trim() && screenshots.length < 5) {
      setScreenshots([...screenshots, screenshotUrl.trim()]);
      setScreenshotUrl("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || submitting) return;

    if (!canPost) {
      setError("You need at least 0 reputation to post. Test some apps first!");
      return;
    }

    setSubmitting(true);
    setError("");

    const slug = slugify(title) + "-" + Date.now().toString(36);

    const { data, error: insertError } = await supabase
      .from("posts")
      .insert({
        author_id: user.id,
        title: title.trim(),
        slug,
        platform,
        testing_link: testingLink.trim(),
        description: description.trim(),
        requirements: requirements.trim() || null,
        feedback_requested: feedbackRequested.trim() || null,
        screenshots,
        tags: tags
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      setSubmitting(false);
      return;
    }

    // Deduct reputation for posting
    await supabase.from("reputation_log").insert({
      user_id: user.id,
      action: "post_request",
      points: -15,
      reference_id: data.id,
    });
    await supabase
      .from("profiles")
      .update({ reputation: (profile?.reputation || 0) - 15 })
      .eq("id", user.id);

    router.push(`/post/${data.slug}`);
  };

  if (!user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-xl font-bold text-foreground">Sign in to create a post</h2>
          <a
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground mb-2">Create Testing Request</h1>
      <p className="text-sm text-muted-foreground mb-8">
        Share your app&apos;s testing link and get feedback from the community. Costs 15 reputation points.
      </p>

      {!canPost && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
          <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-destructive">Insufficient reputation</p>
            <p className="text-sm text-muted-foreground">
              You need at least 0 reputation to create a post. Current: {profile?.reputation || 0}.
              Test other apps to earn reputation!
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Need Android testers for my AI note-taking app"
            className="w-full rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            required
            maxLength={200}
          />
        </div>

        {/* Platform */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Platform *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {(Object.entries(PLATFORM_CONFIG) as [Platform, (typeof PLATFORM_CONFIG)[Platform]][]).map(
              ([key, config]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPlatform(key)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                    platform === key
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border bg-card text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {config.icon} {config.label}
                </button>
              )
            )}
          </div>
        </div>

        {/* Testing Link */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Testing Link *
          </label>
          <input
            type="url"
            value={testingLink}
            onChange={(e) => setTestingLink(e.target.value)}
            placeholder="https://play.google.com/apps/testing/com.example.app"
            className="w-full rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            required
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Google Play, TestFlight, APK download, or web app URL
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Description *
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your app, what it does, and what stage it's in..."
            rows={5}
            className="w-full rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent resize-none"
            required
          />
        </div>

        {/* Requirements */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Requirements
          </label>
          <input
            type="text"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Android 12+, iPhone with iOS 16+"
            className="w-full rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>

        {/* Feedback Requested */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Feedback Requested
          </label>
          <textarea
            value={feedbackRequested}
            onChange={(e) => setFeedbackRequested(e.target.value)}
            placeholder="Looking for feedback on onboarding flow, UI bugs, and performance..."
            rows={3}
            className="w-full rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent resize-none"
          />
        </div>

        {/* Screenshots */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Screenshots (URL)
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={screenshotUrl}
              onChange={(e) => setScreenshotUrl(e.target.value)}
              placeholder="https://example.com/screenshot.png"
              className="flex-1 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
            <button
              type="button"
              onClick={addScreenshot}
              disabled={!screenshotUrl.trim() || screenshots.length >= 5}
              className="rounded-xl bg-muted border border-border px-4 py-3 text-sm font-medium text-foreground hover:bg-accent/10 disabled:opacity-50"
            >
              <ImageIcon className="h-4 w-4" />
            </button>
          </div>
          {screenshots.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {screenshots.map((url, i) => (
                <div key={i} className="relative group">
                  <img
                    src={url}
                    alt={`Screenshot ${i + 1}`}
                    className="h-20 w-20 rounded-lg object-cover border border-border"
                  />
                  <button
                    type="button"
                    onClick={() => setScreenshots(screenshots.filter((_, j) => j !== i))}
                    className="absolute -top-1.5 -right-1.5 rounded-full bg-destructive p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-1.5">
            Tags
          </label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="productivity, ai, notes (comma separated)"
            className="w-full rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting || !canPost}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-base font-semibold text-accent-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Send className="h-5 w-5" />
          {submitting ? "Creating..." : "Create Testing Request (-15 rep)"}
        </button>
      </form>
    </div>
  );
}
