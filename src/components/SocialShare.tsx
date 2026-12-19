"use client";

import { useEffect, useState } from "react";
import { SITE_URL } from "@/lib/supabase";

interface SocialShareProps {
  title?: string;
  url?: string;
  description?: string;
  label?: string;
  compact?: boolean;
  onToast?: (msg: string) => void;
}

export default function SocialShare({
  title = "Tidy Nest",
  url,
  description = "Small-space and renter-friendly home organization ideas and free checklists.",
  label = "Share with friends",
  compact = false,
  onToast,
}: SocialShareProps) {
  const [resolvedUrl, setResolvedUrl] = useState(url || SITE_URL);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (url) {
      setResolvedUrl(url);
    } else if (typeof window !== "undefined") {
      setResolvedUrl(window.location.href);
    }
  }, [url]);

  const shareText = description ? `${title} — ${description}` : title;
  const encodedUrl = encodeURIComponent(resolvedUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(shareText);

  async function handleNativeShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text: description || title,
          url: resolvedUrl,
        });
        return;
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      onToast?.("Link copied — ready to share with friends ✓");
    } catch {
      onToast?.(resolvedUrl);
    }
  }

  const channels = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${resolvedUrl}`)}`,
      className: "ss-wa",
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2a9.93 9.93 0 0 0-8.46 15.16L2 22l4.98-1.52A9.95 9.95 0 1 0 12.04 2Zm5.8 14.12c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.14-.96-.32-1.65-.62-2.9-1.26-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.83 2.02.9 2.17.08.14.12.31.02.5-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.14-.3.3-.13.6.17.29.77 1.27 1.66 2.06 1.14 1.02 2.1 1.34 2.4 1.48.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.14.27.1 1.71.81 2 .95.29.15.48.22.55.34.08.12.08.7-.16 1.38Z" />
        </svg>
      ),
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      className: "ss-fb",
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.49-1.46H16.7V4.96c-.3-.04-1.33-.13-2.53-.13-2.5 0-4.22 1.53-4.22 4.34V11H7.2v3h2.75v8h3.55Z" />
        </svg>
      ),
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      className: "ss-x",
      icon: (
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
          <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.82l4.71 6.23 5.46-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
        </svg>
      ),
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      className: "ss-tg",
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M21.94 4.66a1.1 1.1 0 0 0-1.16-.18L3.1 11.46a1.05 1.05 0 0 0 .06 1.98l4.46 1.4 1.72 5.38c.13.41.63.54.93.24l2.48-2.42 4.67 3.44c.42.31 1.02.09 1.14-.42l3.6-15.27a1.1 1.1 0 0 0-.22-1.13ZM9.4 14.37l8.53-5.34-6.75 6.45-.33 2.98-1.45-4.09Z" />
        </svg>
      ),
    },
    {
      name: "Email",
      href: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${shareText}\n\n${resolvedUrl}`)}`,
      className: "ss-mail",
      icon: (
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      ),
    },
  ];

  return (
    <div className={`social-share${compact ? " social-share--compact" : ""}`} aria-label={label}>
      <span className="ss-label">{label}:</span>
      <div className="ss-list">
        <button
          type="button"
          className="ss-btn ss-native"
          onClick={handleNativeShare}
          aria-label="Share with friends"
          title="Share with friends"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
          </svg>
          {!compact && <span>{copied ? "Copied!" : "Share"}</span>}
        </button>
        {channels.map((ch) => (
          <a
            key={ch.name}
            className={`ss-btn ${ch.className}`}
            href={ch.href}
            target={ch.name === "Email" ? undefined : "_blank"}
            rel={ch.name === "Email" ? undefined : "noopener noreferrer"}
            aria-label={`Share on ${ch.name}`}
            title={`Share on ${ch.name}`}
          >
            {ch.icon}
            {!compact && <span className="ss-name">{ch.name}</span>}
          </a>
        ))}
      </div>
    </div>
  );
}
