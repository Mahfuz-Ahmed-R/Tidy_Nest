"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CATEGORIES, type Post } from "@/lib/supabase";

const PER_PAGE = 12;

interface ExplorerProps {
  posts: Post[];
}

export function Explorer({ posts }: ExplorerProps) {
  const [cat, setCat] = useState<string>("All");
  const [rawQuery, setRawQuery] = useState<string>("");
  const [query, setQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const ideasRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(rawQuery.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [rawQuery]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (cat !== "All" && p.cat !== cat) return false;
      if (!query) return true;
      const q = query.toLowerCase();
      const hay = `${p.title} ${p.short} ${p.cat} ${p.tags.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [posts, cat, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const slice = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return filtered.slice(start, start + PER_PAGE);
  }, [filtered, currentPage]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setQuery(rawQuery.trim());
    setPage(1);
    ideasRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handlePageChange(next: number) {
    setPage(next);
    ideasRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const resultLabel =
    `${filtered.length} ${filtered.length === 1 ? "idea" : "ideas"}` +
    (query ? ` for “${query}”` : "") +
    (cat !== "All" ? ` in ${cat}` : "");

  return (
    <>
      <div className="wrap hero">
        <div className="hero-grid">
          <div>
            <h1>
              A small home can still feel <em>calm and roomy.</em>
            </h1>
            <p className="lede">
              Tidy Nest is home organization for real life: small flats, rented rooms, and tight
              budgets. Every idea comes with clear steps, exact sizes, and a free printable
              checklist. It all runs on one simple system —{" "}
              <strong>The 15-Minute Renter Reset</strong>: 15 minutes a night, 15 minutes on
              Sunday, and a home that stays tidy without drilling, damage, or a big budget.
            </p>
            <ul className="hero-points">
              <li>Small spaces first</li>
              <li>Renter-friendly, no drilling</li>
              <li>Most ideas under $25</li>
              <li>Free checklist in every post</li>
            </ul>
            <form className="searchbox" id="heroSearch" role="search" onSubmit={handleSearchSubmit}>
              <input
                type="search"
                id="heroSearchInput"
                value={rawQuery}
                onChange={(e) => setRawQuery(e.target.value)}
                placeholder="Try “pantry”, “closet”, “under bed”…"
                aria-label="Search organization ideas"
              />
              <button className="btn" type="submit">
                Search
              </button>
            </form>
          </div>
          <div>
            <div className="hero-img">
              <img
                src="/hero.jpg"
                alt="Bright, calm living room with tidy built-in shelves, woven baskets and folded textiles"
              />
            </div>
            <p className="hero-cap">The goal: shelves you can keep tidy in 10 minutes a day.</p>
          </div>
        </div>
      </div>

      <div className="wrap">
        <section className="block" aria-labelledby="ideasH">
          <div className="sec-head">
            <h2 id="ideasH" ref={ideasRef}>
              Organization ideas
            </h2>
            <p id="resultCount" role="status">
              {resultLabel}
            </p>
          </div>
          <p className="sec-sub">
            Start with one room and one problem. Each post is a small project you can finish in an
            afternoon — most in under an hour.
          </p>

          <div className="filters" id="filters" role="group" aria-label="Filter by category">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className="chip-btn"
                aria-pressed={cat === c}
                onClick={() => {
                  setCat(c);
                  setPage(1);
                }}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid" id="grid" aria-live="polite">
            {slice.length === 0 ? (
              <div className="empty">
                <strong>No ideas match that search yet.</strong>
                <br />
                Try “pantry”, “closet” or “reset” — or{" "}
                <button
                  type="button"
                  onClick={() => {
                    setCat("All");
                    setRawQuery("");
                    setQuery("");
                    setPage(1);
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--accent-dark)",
                    textDecoration: "underline",
                    cursor: "pointer",
                    padding: 0,
                    fontWeight: 700,
                    minHeight: "auto",
                  }}
                >
                  clear the filters
                </button>{" "}
                to see all {posts.length} posts.
              </div>
            ) : (
              slice.map((p, i) => (
                <article
                  key={p.slug}
                  className="card"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <Link className="ph" href={`/post/${p.slug}`} aria-label={p.title}>
                    {p.img ? <img src={p.img} alt={p.alt} loading="lazy" /> : null}
                  </Link>
                  <div className="body">
                    <span className="cat">{p.cat}</span>
                    <h3>
                      <Link href={`/post/${p.slug}`}>{p.title}</Link>
                    </h3>
                    <p>{p.short}</p>
                    <div className="meta">
                      <span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" />
                          <path
                            d="M12 7v5l3.5 2"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                        {p.mins}
                      </span>
                      <span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M3.5 12.5v-9h9l9 9-9 9-9-9Z"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                          />
                          <circle cx="8" cy="8" r="1.8" fill="currentColor" />
                        </svg>
                        {p.cost}
                      </span>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          {totalPages > 1 ? (
            <nav className="pager" id="pager" aria-label="Pages">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={n === currentPage ? "page" : undefined}
                  onClick={() => handlePageChange(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Next →
              </button>
            </nav>
          ) : null}

          <div className="ad-slot" aria-hidden="true">
            Advertisement
          </div>
        </section>
      </div>
    </>
  );
}
