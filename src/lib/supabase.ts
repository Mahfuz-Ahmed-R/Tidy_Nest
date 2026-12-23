import { cache } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import fallbackData from "@/data/fallback.json";

export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://uienjtdtsyeppurzwqwt.supabase.co";

export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZW5qdGR0c3llcHB1cnp3cXd0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNDk0MDIsImV4cCI6MjExMTcyNTQwMn0.wsolwTp9jiP-7qATcS3X0m8v6x7WYamHoBsipospEVE";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://tidynest-kappa.vercel.app";

export const BUCKET = "tidy-nest-images";
export const TABLE = "tidy_nest_posts";

export const CATEGORIES = [
  "All",
  "Kitchen & Pantry",
  "Bedroom & Closet",
  "Bathroom",
  "Small Spaces",
  "Renters",
  "Declutter",
  "Routines & Resets",
] as const;

export const POST_CATEGORIES = CATEGORIES.filter((c) => c !== "All");

export interface PostIdea {
  h: string;
  p: string;
}

export interface PostSupply {
  item: string;
  size: string;
}

export interface PostBody {
  ideas?: PostIdea[];
  supplies?: PostSupply[];
  checklist?: string[];
  tip?: string;
}

export interface PostMeta {
  mins?: string;
  cost?: string;
}

export interface PostRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string | null;
  intro: string | null;
  body: PostBody | null;
  body_html?: string | null;
  image_path: string | null;
  alt_text: string | null;
  tags: string[] | null;
  meta: PostMeta | null;
  featured_order: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface Post {
  id: string;
  slug: string;
  title: string;
  cat: string;
  mins: string;
  cost: string;
  short: string;
  img: string;
  image_path: string;
  alt: string;
  tags: string[];
  intro: string;
  ideas: PostIdea[];
  supplies: PostSupply[];
  checklist: string[];
  tip: string;
  featured_order: number;
  created_at: string;
  updated_at: string;
}

export function photoUrl(imagePath?: string | null): string {
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath) || imagePath.startsWith("data:")) {
    return imagePath;
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${imagePath}`;
}

export function mapRow(r: PostRow): Post {
  const b = r.body || {};
  const m = r.meta || {};
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    cat: r.category,
    mins: m.mins || "15 min",
    cost: m.cost || "Free",
    short: r.excerpt || "",
    img: photoUrl(r.image_path),
    image_path: r.image_path || "",
    alt: r.alt_text || "",
    tags: Array.isArray(r.tags) ? r.tags : [],
    intro: r.intro || "",
    ideas: Array.isArray(b.ideas) ? b.ideas : [],
    supplies: Array.isArray(b.supplies) ? b.supplies : [],
    checklist: Array.isArray(b.checklist) ? b.checklist : [],
    tip: b.tip || "",
    featured_order: r.featured_order || 0,
    created_at: r.created_at || "2026-12-02T00:00:00.000Z",
    updated_at: r.updated_at || r.created_at || "2026-12-07T00:00:00.000Z",
  };
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (typeof window === "undefined") {
    return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
  }
  if (!browserClient) {
    browserClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return browserClient;
}

export function getFallbackPosts(): Post[] {
  return (fallbackData as PostRow[]).map(mapRow);
}

export const getPosts = cache(async (): Promise<Post[]> => {
  try {
    const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .order("featured_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return getFallbackPosts();
    }
    const dbPosts = (data as PostRow[]).map(mapRow);
    const dbSlugs = new Set(dbPosts.map((p) => p.slug));
    const extra = getFallbackPosts().filter((p) => !dbSlugs.has(p.slug));
    return [...dbPosts, ...extra].sort(
      (a, b) => a.featured_order - b.featured_order
    );
  } catch {
    return getFallbackPosts();
  }
});

export const getPostBySlug = cache(async (slug: string): Promise<Post | null> => {
  try {
    const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: false },
    });
    const { data, error } = await sb
      .from(TABLE)
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (!error && data) {
      return mapRow(data as PostRow);
    }
  } catch {
    // fall through to fallback
  }

  const fb = getFallbackPosts().find((p) => p.slug === slug);
  return fb || null;
});
