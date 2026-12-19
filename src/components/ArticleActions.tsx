"use client";

import { useState } from "react";
import Link from "next/link";
import { SITE_URL, type Post } from "@/lib/supabase";
import SocialShare from "@/components/SocialShare";

interface ArticleActionsProps {
  post: Post;
}

export function ArticleActions({ post }: ArticleActionsProps) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  function showToast(msg: string) {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  }

  function downloadChecklist() {
    const lines = [
      `TIDY NEST — ${post.title}`,
      `Time: ${post.mins} · Cost: ${post.cost}`,
      "",
      "CHECKLIST:",
      ...post.checklist.map((c, i) => `[ ] ${i + 1}. ${c}`),
      "",
      "WHAT YOU NEED:",
      ...post.supplies.map((s) => `- ${s.item} — ${s.size}`),
      "",
      `TIP: ${post.tip}`,
      "",
      "From Tidy Nest — small space, big calm.",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `tidy-nest-${post.slug}-checklist.txt`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 400);
    showToast("Checklist downloaded — print it or keep it on your phone.");
  }

  async function copyLink() {
    const url = `${SITE_URL}/post/${post.slug}/`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied to clipboard ✓");
    } catch {
      showToast(url);
    }
  }

  const postUrl = `${SITE_URL}/post/${post.slug}/`;
  const pinterestHref = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(
    postUrl
  )}&media=${encodeURIComponent(post.img)}&description=${encodeURIComponent(
    `${post.title} — ${post.short}`
  )}`;

  return (
    <>
      <div className="article-actions">
        <button type="button" className="btn" onClick={downloadChecklist}>
          Download the checklist (.txt)
        </button>
        <a
          className="btn terra"
          href={pinterestHref}
          target="_blank"
          rel="noopener noreferrer"
        >
          Save to Pinterest
        </a>
        <button type="button" className="btn ghost" onClick={() => window.print()}>
          Print
        </button>
        <button type="button" className="btn ghost" onClick={copyLink}>
          Copy link
        </button>
        <Link className="btn ghost" href="/">
          ← All ideas
        </Link>
        <SocialShare
          title={post.title}
          url={postUrl}
          description={post.short}
          onToast={showToast}
        />
      </div>

      <div className={`toast${toastMsg ? " show" : ""}`} role="status" aria-live="polite">
        {toastMsg || ""}
      </div>
    </>
  );
}
