"use client";

import { useEffect, useState } from "react";

interface TocItem {
  id: string;
  text: string;
}

interface ReadingToolsProps {
  site: string;
  slug: string;
  title: string;
  containerSelector?: string;
}

export default function ReadingTools({
  site,
  slug,
  title,
  containerSelector = "article, .guide-card, .art-body, .a-body",
}: ReadingToolsProps) {
  const [progress, setProgress] = useState(0);
  const [toc, setToc] = useState<TocItem[]>([]);
  const [saved, setSaved] = useState(false);

  const storageKey = `saved_posts_${site}_v1`;

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      const list: { slug: string; title: string }[] = raw ? JSON.parse(raw) : [];
      setSaved(list.some((item) => item.slug === slug));
    } catch {
      setSaved(false);
    }
  }, [storageKey, slug]);

  useEffect(() => {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    const headings = Array.from(container.querySelectorAll("h2"));
    const items: TocItem[] = [];
    headings.forEach((h, idx) => {
      const text = (h.textContent || "").trim();
      if (!text) return;
      if (!h.id) {
        const slugified = text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        h.id = slugified || `section-${idx + 1}`;
      }
      items.push({ id: h.id, text });
    });
    setToc(items);
  }, [containerSelector, slug]);

  function toggleSave() {
    try {
      const raw = window.localStorage.getItem(storageKey);
      const list: { slug: string; title: string; savedAt: string }[] = raw
        ? JSON.parse(raw)
        : [];
      const exists = list.some((item) => item.slug === slug);
      const next = exists
        ? list.filter((item) => item.slug !== slug)
        : [{ slug, title, savedAt: new Date().toISOString() }, ...list];
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setSaved(!exists);
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <>
      <div
        className="read-progress"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Reading progress"
        style={{ width: `${progress}%` }}
      />

      <div className="reading-toolbar">
        <button
          type="button"
          className={`bookmark-btn${saved ? " saved" : ""}`}
          onClick={toggleSave}
          aria-pressed={saved}
        >
          {saved ? "★ Saved for later" : "☆ Save for later"}
        </button>

        {toc.length >= 2 && (
          <details className="toc-box">
            <summary>In this guide ({toc.length})</summary>
            <ol>
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.text}</a>
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </>
  );
}
