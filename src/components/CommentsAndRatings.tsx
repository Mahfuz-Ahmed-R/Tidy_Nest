"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { getSupabaseClient } from "@/lib/supabase";

export interface CommentItem {
  id: string;
  site: string;
  slug: string;
  parent_id: string | null;
  author_name: string;
  rating: number | null;
  body: string;
  created_at: string;
}

interface CommentsAndRatingsProps {
  site: "tasty-plate" | "tidy-nest" | "money-moves" | "grow-easy" | "budget-wedding";
  slug: string;
  itemLabel?: string;
}

function getVoterToken(): string {
  if (typeof window === "undefined") return "";
  const key = "site_voter_token_v1";
  let token = window.localStorage.getItem(key);
  if (!token) {
    token =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `v_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(key, token);
  }
  return token;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function CommentsAndRatings({
  site,
  slug,
  itemLabel = "post",
}: CommentsAndRatingsProps) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [ratings, setRatings] = useState<number[]>([]);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [ratingMsg, setRatingMsg] = useState("");

  // New comment form state
  const [authorName, setAuthorName] = useState("");
  const [commentRating, setCommentRating] = useState<number>(0);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Reply state
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyAuthor, setReplyAuthor] = useState("");
  const [replyBody, setReplyBody] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);

  const votedStorageKey = `rated_${site}_${slug}`;

  async function loadData() {
    setLoading(true);
    try {
      const sb = getSupabaseClient();
      const [commentsRes, ratingsRes] = await Promise.all([
        sb
          .from("post_comments")
          .select("id, site, slug, parent_id, author_name, rating, body, created_at")
          .eq("site", site)
          .eq("slug", slug)
          .order("created_at", { ascending: false }),
        sb
          .from("post_ratings")
          .select("rating")
          .eq("site", site)
          .eq("slug", slug),
      ]);

      if (!commentsRes.error && commentsRes.data) {
        setComments(commentsRes.data as CommentItem[]);
      }
      if (!ratingsRes.error && ratingsRes.data) {
        setRatings(ratingsRes.data.map((r: { rating: number }) => r.rating));
      }
    } catch {
      // Keep graceful empty state if offline
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(votedStorageKey);
      if (saved) {
        const parsed = Number(saved);
        if (parsed >= 1 && parsed <= 5) setUserRating(parsed);
      }
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site, slug]);

  const { avgRating, ratingCount } = useMemo(() => {
    if (ratings.length === 0) return { avgRating: 0, ratingCount: 0 };
    const sum = ratings.reduce((acc, v) => acc + v, 0);
    return {
      avgRating: Math.round((sum / ratings.length) * 10) / 10,
      ratingCount: ratings.length,
    };
  }, [ratings]);

  const { topLevel, repliesByParent } = useMemo(() => {
    const top: CommentItem[] = [];
    const byParent: Record<string, CommentItem[]> = {};
    for (const c of comments) {
      if (c.parent_id) {
        if (!byParent[c.parent_id]) byParent[c.parent_id] = [];
        byParent[c.parent_id].push(c);
      } else {
        top.push(c);
      }
    }
    for (const key of Object.keys(byParent)) {
      byParent[key].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    }
    return { topLevel: top, repliesByParent: byParent };
  }, [comments]);

  async function handleRate(stars: number) {
    if (userRating !== null) {
      setRatingMsg(`You already rated this ${itemLabel} ${userRating}/5.`);
      return;
    }
    const token = getVoterToken();
    setUserRating(stars);
    setRatings((prev) => [...prev, stars]);
    setRatingMsg(`Thanks! You rated this ${itemLabel} ${stars}/5.`);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(votedStorageKey, String(stars));
    }

    try {
      const sb = getSupabaseClient();
      const { error } = await sb.from("post_ratings").insert({
        site,
        slug,
        rating: stars,
        voter_token: token,
      });
      if (error && error.code !== "23505") {
        setRatingMsg("Could not save rating right now. Please try again.");
      }
    } catch {
      setRatingMsg("Could not save rating right now.");
    }
  }

  async function handleCommentSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = authorName.trim();
    const cleanBody = body.trim();
    if (!cleanName || cleanBody.length < 2) {
      setFormMsg({
        type: "err",
        text: "Please enter your name and a comment (at least 2 characters).",
      });
      return;
    }

    setSubmitting(true);
    setFormMsg(null);
    try {
      const sb = getSupabaseClient();
      const { data, error } = await sb
        .from("post_comments")
        .insert({
          site,
          slug,
          author_name: cleanName.slice(0, 80),
          rating: commentRating > 0 ? commentRating : null,
          body: cleanBody.slice(0, 2000),
          status: "approved",
        })
        .select("id, site, slug, parent_id, author_name, rating, body, created_at")
        .single();

      if (error) {
        setFormMsg({ type: "err", text: "Could not post comment. Please try again." });
        return;
      }

      if (data) {
        setComments((prev) => [data as CommentItem, ...prev]);
      }

      if (commentRating > 0 && userRating === null) {
        await handleRate(commentRating);
      }

      setAuthorName("");
      setCommentRating(0);
      setBody("");
      setFormMsg({ type: "ok", text: "Comment posted!" });
    } catch {
      setFormMsg({ type: "err", text: "Network error while posting comment." });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReplySubmit(e: FormEvent, parentId: string) {
    e.preventDefault();
    const cleanName = replyAuthor.trim();
    const cleanBody = replyBody.trim();
    if (!cleanName || cleanBody.length < 2) return;

    setReplySubmitting(true);
    try {
      const sb = getSupabaseClient();
      const { data, error } = await sb
        .from("post_comments")
        .insert({
          site,
          slug,
          parent_id: parentId,
          author_name: cleanName.slice(0, 80),
          body: cleanBody.slice(0, 2000),
          status: "approved",
        })
        .select("id, site, slug, parent_id, author_name, rating, body, created_at")
        .single();

      if (!error && data) {
        setComments((prev) => [data as CommentItem, ...prev]);
        setReplyToId(null);
        setReplyAuthor("");
        setReplyBody("");
      }
    } finally {
      setReplySubmitting(false);
    }
  }

  return (
    <section className="engagement-box" aria-label="Ratings and comments">
      <div className="rating-bar">
        <div>
          <span className="rating-eyebrow">Rate this {itemLabel}</span>
          <div className="rating-summary">
            {ratingCount > 0 ? (
              <>
                <strong>{avgRating.toFixed(1)}</strong> / 5{" "}
                <span className="rating-count">
                  ({ratingCount} {ratingCount === 1 ? "rating" : "ratings"})
                </span>
              </>
            ) : (
              <span className="rating-count">Be the first to rate this {itemLabel}</span>
            )}
          </div>
        </div>
        <div className="star-picker" role="group" aria-label={`Rate this ${itemLabel}`}>
          {[1, 2, 3, 4, 5].map((star) => {
            const active = (hoverRating || userRating || 0) >= star;
            return (
              <button
                key={star}
                type="button"
                className={`star-btn${active ? " active" : ""}`}
                aria-label={`${star} out of 5 stars`}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => handleRate(star)}
              >
                ★
              </button>
            );
          })}
        </div>
      </div>
      {ratingMsg && <p className="rating-feedback">{ratingMsg}</p>}

      <div className="comments-wrap">
        <h2 className="comments-heading">
          Comments {comments.length > 0 ? `(${comments.length})` : ""}
        </h2>

        <form className="comment-form" onSubmit={handleCommentSubmit}>
          <div className="comment-form-row">
            <label>
              <span>Name</span>
              <input
                type="text"
                required
                maxLength={80}
                placeholder="Your name"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
              />
            </label>
            <label>
              <span>Optional rating</span>
              <div className="star-picker small" role="group" aria-label="Optional rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-btn${commentRating >= star ? " active" : ""}`}
                    aria-label={`Attach ${star} stars`}
                    onClick={() =>
                      setCommentRating((prev) => (prev === star ? 0 : star))
                    }
                  >
                    ★
                  </button>
                ))}
              </div>
            </label>
          </div>
          <label>
            <span>Comment</span>
            <textarea
              required
              rows={3}
              maxLength={2000}
              placeholder={`Share your thoughts, tweaks, or questions about this ${itemLabel}…`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>
          <div className="comment-form-actions">
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Posting…" : "Post Comment"}
            </button>
            {formMsg && (
              <span className={`comment-status ${formMsg.type}`}>{formMsg.text}</span>
            )}
          </div>
        </form>

        {loading ? (
          <p className="comments-empty">Loading comments…</p>
        ) : topLevel.length === 0 ? (
          <p className="comments-empty">
            No comments yet. Leave the first comment or question above!
          </p>
        ) : (
          <ul className="comment-list">
            {topLevel.map((c) => {
              const replies = repliesByParent[c.id] || [];
              return (
                <li key={c.id} className="comment-item">
                  <div className="comment-head">
                    <strong>{c.author_name}</strong>
                    {c.rating ? (
                      <span className="comment-stars" aria-label={`${c.rating} out of 5 stars`}>
                        {"★".repeat(c.rating)}
                        {"☆".repeat(5 - c.rating)}
                      </span>
                    ) : null}
                    <time dateTime={c.created_at}>{formatDate(c.created_at)}</time>
                  </div>
                  <p className="comment-body">{c.body}</p>
                  <button
                    type="button"
                    className="reply-toggle"
                    onClick={() => setReplyToId((id) => (id === c.id ? null : c.id))}
                  >
                    {replyToId === c.id ? "Cancel" : "Reply"}
                  </button>

                  {replyToId === c.id && (
                    <form
                      className="reply-form"
                      onSubmit={(e) => handleReplySubmit(e, c.id)}
                    >
                      <input
                        type="text"
                        required
                        maxLength={80}
                        placeholder="Your name"
                        value={replyAuthor}
                        onChange={(e) => setReplyAuthor(e.target.value)}
                      />
                      <textarea
                        required
                        rows={2}
                        maxLength={2000}
                        placeholder="Write a reply…"
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                      />
                      <button type="submit" className="btn ghost" disabled={replySubmitting}>
                        {replySubmitting ? "Replying…" : "Post Reply"}
                      </button>
                    </form>
                  )}

                  {replies.length > 0 && (
                    <ul className="reply-list">
                      {replies.map((r) => (
                        <li key={r.id} className="comment-item reply">
                          <div className="comment-head">
                            <strong>{r.author_name}</strong>
                            <time dateTime={r.created_at}>{formatDate(r.created_at)}</time>
                          </div>
                          <p className="comment-body">{r.body}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
