import { Explorer } from "@/components/Explorer";
import { websiteJsonLd } from "@/lib/ld";
import { getPosts } from "@/lib/supabase";

export const revalidate = 60;

export default async function HomePage() {
  const posts = await getPosts();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
      />
      <Explorer posts={posts} />
    </>
  );
}
