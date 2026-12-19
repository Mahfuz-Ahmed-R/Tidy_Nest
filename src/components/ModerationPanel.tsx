"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase";

interface AdminComment {
  id: string;
  slug: string;
  author_name: string;
  rating: number | null;
  body: string;
  status: "approved" | "pending" | "hidden";
  created_at: string;
}

interface AdminMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: "new" | "read" | "archived";
  created_at: string;
}

interface ModerationPanelProps {
  site: "tasty-plate" | "tidy-nest" | "money-moves" | "grow-easy" | "budget-wedding";
}

export default function ModerationPanel({ site }: ModerationPanelProps) {
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"comments" | "messages">("comments");

  async function loadAll() {
    setLoading(true);
    try {
      const sb = getSupabaseClient();
      const [cRes, mRes] = await Promise.all([
        sb
          .from("post_comments")
          .select("id, slug, author_name, rating, body, status, created_at")
          .eq("site", site)
          .order("created_at", { ascending: false })
          .limit(100),
        sb
          .from("contact_messages")
          .select("id, name, email, message, status, created_at")
          .eq("site", site)
          .order("created_at", { ascending: false })
          .limit(100),
      ]);
      if (!cRes.error && cRes.data) setComments(cRes.data as AdminComment[]);
      if (!mRes.error && mRes.data) setMessages(mRes.data as AdminMessage[]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site]);

  async function setCommentStatus(id: string, status: "approved" | "hidden") {
    const sb = getSupabaseClient();
    const { error } = await sb.from("post_comments").update({ status }).eq("id", id);
    if (!error) {
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    }
  }

  async function deleteComment(id: string) {
    const sb = getSupabaseClient();
    const { error } = await sb.from("post_comments").delete().eq("id", id);
    if (!error) {
      setComments((prev) => prev.filter((c) => c.id !== id));
    }
  }

  async function setMessageStatus(id: string, status: "read" | "archived") {
    const sb = getSupabaseClient();
    const { error } = await sb.from("contact_messages").update({ status }).eq("id", id);
    if (!error) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    }
  }

  async function deleteMessage(id: string) {
    const sb = getSupabaseClient();
    const { error } = await sb.from("contact_messages").delete().eq("id", id);
    if (!error) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  }

  return (
    <section className="mod-panel" aria-label="Comments and messages moderation">
      <div className="mod-head">
        <h2>Community &amp; Inbox</h2>
        <div className="mod-tabs">
          <button
            type="button"
            className={`btn ghost${tab === "comments" ? " active" : ""}`}
            onClick={() => setTab("comments")}
          >
            Comments ({comments.length})
          </button>
          <button
            type="button"
            className={`btn ghost${tab === "messages" ? " active" : ""}`}
            onClick={() => setTab("messages")}
          >
            Contact Messages ({messages.length})
          </button>
          <button type="button" className="btn ghost" onClick={loadAll}>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <p style={{ color: "var(--ink-soft, var(--muted, #666))" }}>Loading…</p>
      ) : tab === "comments" ? (
        comments.length === 0 ? (
          <p style={{ color: "var(--ink-soft, var(--muted, #666))" }}>No comments yet.</p>
        ) : (
          <ul className="mod-list">
            {comments.map((c) => (
              <li key={c.id} className="mod-item">
                <div className="mod-meta">
                  <strong>{c.author_name}</strong>
                  <span>on {c.slug}</span>
                  <span className={`mod-badge ${c.status}`}>{c.status}</span>
                </div>
                <p>{c.body}</p>
                <div className="mod-actions">
                  {c.status !== "approved" && (
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => setCommentStatus(c.id, "approved")}
                    >
                      Approve
                    </button>
                  )}
                  {c.status !== "hidden" && (
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={() => setCommentStatus(c.id, "hidden")}
                    >
                      Hide
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => deleteComment(c.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )
      ) : messages.length === 0 ? (
        <p style={{ color: "var(--ink-soft, var(--muted, #666))" }}>No contact messages yet.</p>
      ) : (
        <ul className="mod-list">
          {messages.map((m) => (
            <li key={m.id} className="mod-item">
              <div className="mod-meta">
                <strong>{m.name}</strong>
                <span>({m.email})</span>
                <span className={`mod-badge ${m.status}`}>{m.status}</span>
              </div>
              <p>{m.message}</p>
              <div className="mod-actions">
                {m.status === "new" && (
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setMessageStatus(m.id, "read")}
                  >
                    Mark Read
                  </button>
                )}
                {m.status !== "archived" && (
                  <button
                    type="button"
                    className="btn ghost"
                    onClick={() => setMessageStatus(m.id, "archived")}
                  >
                    Archive
                  </button>
                )}
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => deleteMessage(m.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
