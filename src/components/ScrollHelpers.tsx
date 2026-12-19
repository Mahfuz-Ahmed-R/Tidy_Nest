"use client";

import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";

export function ScrollHelpers() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const y = window.scrollY || 0;
        setProgress(max > 0 ? (y / max) * 100 : 0);
        setShowTop(y > 600);
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToTop() {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <>
      <div
        id="scroll-progress"
        aria-hidden="true"
        style={{ width: `${progress}%` }}
      />
      <ThemeToggle />
      <button
        type="button"
        id="toTop"
        className={showTop ? "show" : ""}
        aria-label="Back to top"
        onClick={scrollToTop}
      >
        ↑
      </button>
    </>
  );
}
