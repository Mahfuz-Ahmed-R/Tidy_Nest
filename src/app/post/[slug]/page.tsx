import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleActions } from "@/components/ArticleActions";
import CommentsAndRatings from "@/components/CommentsAndRatings";
import ReadingTools from "@/components/ReadingTools";
import AuthorBox from "@/components/AuthorBox";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdSlot from "@/components/AdSlot";
import InteractiveChecklist from "@/components/InteractiveChecklist";
import { articleJsonLd } from "@/lib/ld";
import { getPostBySlug, getPosts, SITE_URL } from "@/lib/supabase";

export const revalidate = 60;

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return {
      title: "Not Found — Tidy Nest",
    };
  }

  const url = `${SITE_URL}/post/${post.slug}/`;
  const title = `${post.title} | Tidy Nest`;

  return {
    title,
    description: post.short,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "article",
      title,
      description: post.short,
      url,
      siteName: "Tidy Nest",
      images: post.img ? [{ url: post.img, alt: post.alt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: post.short,
      images: post.img ? [post.img] : undefined,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([getPostBySlug(slug), getPosts()]);

  if (!post) {
    notFound();
  }

  const sameCat = allPosts.filter((p) => p.slug !== post.slug && p.cat === post.cat);
  const otherPosts = allPosts.filter((p) => p.slug !== post.slug && p.cat !== post.cat);
  const related = [...sameCat, ...otherPosts].slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(post)) }}
      />
      <div className="wrap">
        <Breadcrumbs
          siteUrl={SITE_URL}
          homeLabel="Ideas"
          category={post.cat}
          title={post.title}
          currentUrl={`${SITE_URL}/post/${post.slug}/`}
        />
        <ReadingTools
          site="tidy-nest"
          slug={post.slug}
          title={post.title}
          containerSelector="article.article"
        />
        <article className="article">
          <h1>{post.title}</h1>
          <p className="standfirst">{post.short}</p>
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
              {post.mins}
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
              {post.cost}
            </span>
            <span>Free printable checklist included</span>
          </div>

          {post.img ? (
            <figure>
              <img src={post.img} alt={post.alt} />
              {post.alt ? <figcaption>{post.alt}.</figcaption> : null}
            </figure>
          ) : null}

          <p>{post.intro}</p>

          <h2>The ideas, in order</h2>
          {post.ideas.map((it, i) => (
            <div className="idea" key={i}>
              <h3>
                <span className="n">{i + 1}</span>
                {it.h}
              </h3>
              <p dangerouslySetInnerHTML={{ __html: it.p }} />
            </div>
          ))}

          <div className="two-col">
            <div className="panel">
              <h3>What you need (with sizes)</h3>
              <ul>
                {post.supplies.map((s, i) => (
                  <li key={i}>
                    <strong>{s.item}</strong> — {s.size}
                  </li>
                ))}
              </ul>
            </div>
            <div className="panel">
              <h3>Free printable checklist</h3>
              <InteractiveChecklist
                items={post.checklist}
                storageKey={`tidy_nest_check_${post.slug}`}
              />
            </div>
          </div>

          <p>
            <strong>One honest tip:</strong> {post.tip}
          </p>

          <ArticleActions post={post} />
        </article>

        <AuthorBox
          siteName="Tidy Nest"
          nicheLine="Practical, renter-friendly home organization ideas, real measurements, and simple daily reset routines."
        />

        <AdSlot />

        <CommentsAndRatings site="tidy-nest" slug={post.slug} itemLabel="guide" />

        {related.length > 0 ? (
          <section className="related-sec" aria-labelledby="relatedH">
            <h2 id="relatedH">More small-space ideas</h2>
            <div className="related-grid">
              {related.map((r, i) => (
                <article
                  key={r.slug}
                  className="card"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <Link className="ph" href={`/post/${r.slug}`} aria-label={r.title}>
                    {r.img ? <img src={r.img} alt={r.alt} loading="lazy" /> : null}
                  </Link>
                  <div className="body">
                    <span className="cat">{r.cat}</span>
                    <h3>
                      <Link href={`/post/${r.slug}`}>{r.title}</Link>
                    </h3>
                    <p>{r.short}</p>
                    <div className="meta">
                      <span>{r.mins}</span>
                      <span>{r.cost}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
