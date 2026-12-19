"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CountUp, HeroSlideshow, type SlideItem } from "@/components/MotionPrimitives";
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

  const slides: SlideItem[] = [
    {
      src: "/hero.jpg",
      alt: "Bright, calm living room with tidy built-in shelves, woven baskets and folded textiles",
      caption: "Living Room Shelves — 10-Min Daily Reset",
    },
    ...posts
      .filter((p) => Boolean(p.img))
      .slice(0, 3)
      .map((p) => ({
        src: p.img,
        alt: p.alt || p.title,
        caption: p.title,
        href: `/post/${p.slug}`,
      })),
  ];

  return (
    <>
      <div className="wrap hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker fade-up" style={{ animationDelay: "0.05s" }}>
              ARCHITECTURAL HOME INDEX · RENTER-FRIENDLY
            </p>
            <h1 className="fade-up" style={{ animationDelay: "0.12s" }}>
              A small home can still feel <em>calm and roomy.</em>
            </h1>
            <p className="lede fade-up" style={{ animationDelay: "0.2s" }}>
              Tidy Nest is home organization for real life: small flats, rented rooms, and tight
              budgets. Every guide comes with measured dimensions and a printable checklist — powered
              by <strong>The 15-Minute Renter Reset</strong>, without drilling or damage.
            </p>
            <ul className="hero-points fade-up" style={{ animationDelay: "0.28s" }}>
              <li>Small spaces first</li>
              <li>No drilling required</li>
              <li>Most under $25</li>
              <li>Free checklists</li>
            </ul>
            <form
              className="searchbox fade-up"
              id="heroSearch"
              role="search"
              onSubmit={handleSearchSubmit}
              style={{ animationDelay: "0.34s" }}
            >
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
            <dl className="hero-metrics fade-up" style={{ animationDelay: "0.4s" }}>
              <div>
                <dt>DAILY RESET</dt>
                <dd>
                  <CountUp target={15} suffix=" min" />
                </dd>
              </div>
              <div>
                <dt>TYPICAL COST</dt>
                <dd>
                  Under <CountUp target={25} prefix="$" />
                </dd>
              </div>
              <div>
                <dt>ROOM GUIDES</dt>
                <dd>
                  <CountUp target={posts.length} suffix="+" />
                </dd>
              </div>
            </dl>
          </div>
          <HeroSlideshow slides={slides} />
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          <span>{posts.map((p) => p.title.toUpperCase()).join("  ·  ")}  ·  </span>
          <span>{posts.map((p) => p.title.toUpperCase()).join("  ·  ")}  ·  </span>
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
                    {p.img ? (
                      <Image
                        src={p.img}
                        alt={p.alt || p.title}
                        fill
                        sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 290px"
                      />
                    ) : null}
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

          <div className="band">
            <div className="band-head">
              <p className="hero-kicker">HOME RESET SYSTEM</p>
              <h2>Three rules for a calm small home</h2>
            </div>
            <div className="steps3">
              <div className="step3">
                <span className="n">01</span>
                <b>Measure once, buy less</b>
                <p>Every guide includes measured shelf, drawer, and under-bed dimensions before you order a single bin.</p>
              </div>
              <div className="step3">
                <span className="n">02</span>
                <b>Zero-drill renter hardware</b>
                <p>Tension rods, command hooks, and freestanding risers keep your security deposit intact.</p>
              </div>
              <div className="step3">
                <span className="n">03</span>
                <b>The 15-minute nightly reset</b>
                <p>Clear counters and high-traffic drop zones in 15 minutes so clutter never compounds.</p>
              </div>
            </div>
          </div>

          <div className="ad-slot" aria-hidden="true">
            Advertisement
          </div>
        </section>
      </div>
    </>
  );
}
