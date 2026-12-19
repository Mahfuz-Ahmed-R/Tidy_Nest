import { getPosts, SITE_URL } from "@/lib/supabase";

export const revalidate = 300;

function escXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = await getPosts();
  const itemsXml = posts
    .map((p) => {
      const link = `${SITE_URL}/post/${p.slug}`;
      const pubDate = p.created_at ? new Date(p.created_at).toUTCString() : new Date().toUTCString();
      const mediaXml = p.img
        ? `\n      <enclosure url="${escXml(p.img)}" type="image/jpeg" />\n      <media:content url="${escXml(p.img)}" medium="image" />`
        : "";
      return `    <item>
      <title>${escXml(p.title)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <description>${escXml(p.short)}</description>
      <category>${escXml(p.cat)}</category>
      <pubDate>${escXml(pubDate)}</pubDate>${mediaXml}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Tidy Nest — Small-Space Home Organization</title>
    <link>${escXml(SITE_URL)}</link>
    <description>Small-space and renter-friendly home organization ideas, declutter checklists and reset routines.</description>
    <language>en-us</language>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
