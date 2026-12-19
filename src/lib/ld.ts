import { SITE_URL, type Post } from "./supabase";

export function articleJsonLd(post: Post) {
  const published = post.created_at ? post.created_at.slice(0, 10) : "2026-12-02";
  const modified = post.updated_at ? post.updated_at.slice(0, 10) : published;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.short,
    image: post.img ? [post.img] : [],
    datePublished: published,
    dateModified: modified,
    author: {
      "@type": "Person",
      name: "Mahfuz Ahmed",
    },
    publisher: {
      "@type": "Organization",
      name: "Tidy Nest",
    },
    mainEntityOfPage: `${SITE_URL}/post/${post.slug}/`,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Tidy Nest",
    url: `${SITE_URL}/`,
    description:
      "Tidy Nest — small-space and renter-friendly home organization ideas, declutter checklists and reset routines. One room, one budget, clear steps and measured sizes.",
  };
}
