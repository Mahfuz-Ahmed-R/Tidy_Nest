"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Post } from "@/lib/supabase";

interface HeaderProps {
  posts: Post[];
}

export function Header({ posts }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [rawQuery, setRawQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Legacy hash redirects (#about, #privacy, #contact, #admin, #post-<slug>)
  useEffect(() => {
    function handleHash() {
      // Legacy hashes are homepage-only; article-page anchors stay untouched.
      if (window.location.pathname !== "/") return;
      const h = (window.location.hash || "").replace(/^#/, "");
      if (!h) return;
      // Preserve the incoming query string exactly as received (raw search,
      // never rebuilt) so Pinterest UTMs survive legacy routing.
      const search = window.location.search;
      if (h === "about") router.replace(`/about${search}`);
      else if (h === "privacy") router.replace(`/privacy${search}`);
      else if (h === "contact") router.replace(`/contact${search}`);
      else if (h === "admin") router.replace(`/admin${search}`);
      else if (/^post-[A-Za-z0-9._~-]+$/.test(h)) {
        router.replace(`/post/${h.slice(5)}${search}`);
      }
    }
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [router]);

  // Ctrl+K / Cmd+K and Escape shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Focus input when overlay opens
  useEffect(() => {
    if (searchOpen) {
      setRawQuery("");
      setDebouncedQuery("");
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  // 200ms debounce for quick-find search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(rawQuery.trim().toLowerCase()), 200);
    return () => clearTimeout(t);
  }, [rawQuery]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const results = useMemo(() => {
    if (!debouncedQuery) return posts;
    return posts.filter((p) => {
      const hay = `${p.title} ${p.cat} ${p.tags.join(" ")}`.toLowerCase();
      return hay.includes(debouncedQuery);
    });
  }, [posts, debouncedQuery]);

  const isCurrent = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header className="site">
        <div className="wrap">
          <div className="bar">
            <Link className="brand" href="/" aria-label="Tidy Nest home">
              <span className="mark" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 11.2 12 4l8 7.2"
                    stroke="#fff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.5 9.8V20h11V9.8"
                    stroke="#fff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9.5 20v-4.6c0-1.4 1.1-2.5 2.5-2.5s2.5 1.1 2.5 2.5V20"
                    stroke="#fff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span>
                <span className="name">Tidy Nest</span>
                <span className="tag">Small space · Big calm</span>
              </span>
            </Link>

            <nav className="main" aria-label="Main">
              <Link
                href="/"
                className="nav-link"
                aria-current={isCurrent("/") ? "page" : undefined}
              >
                Ideas
              </Link>
              <Link
                href="/about"
                className="nav-link"
                aria-current={isCurrent("/about") ? "page" : undefined}
              >
                About
              </Link>
              <Link
                href="/contact"
                className="nav-link"
                aria-current={isCurrent("/contact") ? "page" : undefined}
              >
                Contact
              </Link>
              <button
                type="button"
                className="icon-btn"
                aria-label="Search ideas (Ctrl K)"
                onClick={() => setSearchOpen(true)}
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
                  <path
                    d="m20 20-3.8-3.8"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                className="icon-btn menu-toggle"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((v) => !v)}
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                  {mobileOpen ? (
                    <path
                      d="M6 6l12 12M18 6 6 18"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  ) : (
                    <path
                      d="M4 7h16M4 12h16M4 17h16"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
              </button>
            </nav>
          </div>

          <nav
            className={`mobile-nav${mobileOpen ? " open" : ""}`}
            aria-label="Mobile navigation"
          >
            <Link href="/" aria-current={isCurrent("/") ? "page" : undefined}>
              Ideas
            </Link>
            <Link href="/about" aria-current={isCurrent("/about") ? "page" : undefined}>
              About
            </Link>
            <Link href="/privacy" aria-current={isCurrent("/privacy") ? "page" : undefined}>
              Privacy
            </Link>
            <Link href="/contact" aria-current={isCurrent("/contact") ? "page" : undefined}>
              Contact
            </Link>
          </nav>
        </div>
      </header>

      {/* Quick Find Search Overlay */}
      <div
        className={`overlay${searchOpen ? " open" : ""}`}
        id="overlay"
        role="dialog"
        aria-modal="true"
        aria-label="Search ideas"
        onClick={(e) => {
          if (e.target === e.currentTarget) setSearchOpen(false);
        }}
      >
        <div className="sheet">
          <div className="row">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
              <path
                d="m20 20-3.8-3.8"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <input
              ref={inputRef}
              type="search"
              id="overlayInput"
              value={rawQuery}
              onChange={(e) => setRawQuery(e.target.value)}
              placeholder="Search ideas… (pantry, closet, reset)"
              aria-label="Search ideas"
            />
            <kbd>esc</kbd>
          </div>
          <div className="results" id="overlayResults">
            {results.length === 0 ? (
              <p className="none">
                No ideas match “{debouncedQuery}” yet. Try “pantry”, “closet” or “under bed”.
              </p>
            ) : (
              results.map((p) => (
                <Link
                  key={p.slug}
                  href={`/post/${p.slug}`}
                  onClick={() => setSearchOpen(false)}
                >
                  {p.img ? <img src={p.img} alt="" /> : null}
                  <span>
                    <span className="c">{p.cat}</span>
                    <br />
                    <span className="t">{p.title}</span>
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
