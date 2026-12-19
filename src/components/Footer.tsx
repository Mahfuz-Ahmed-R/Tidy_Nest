import Link from "next/link";
import SocialShare from "@/components/SocialShare";

export function Footer() {
  return (
    <footer className="site">
      <div className="wrap">
        <div className="foot">
          <div className="col">
            <h4>Tidy Nest</h4>
            <p>
              Small-space and renter-friendly home organization: clear steps, measured sizes, honest
              prices, and a free checklist in every post.
            </p>
            <SocialShare compact label="Share with friends" />
          </div>
          <div className="col">
            <h4>Explore</h4>
            <Link href="/">Organization ideas</Link>
            <Link href="/about">About</Link>
            <Link href="/privacy">Privacy policy</Link>
          </div>
          <div className="col">
            <h4>Help</h4>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy policy</Link>
          </div>
          <div className="col">
            <h4>Popular right now</h4>
            <Link href="/post/pantry-organization-budget">Pantry organization under $25</Link>
            <Link href="/post/small-closet-organization">Small closet ideas for renters</Link>
            <Link href="/post/sunday-reset-routine">The Sunday reset routine</Link>
          </div>
        </div>
        <div className="fineprint">
          <span>© 2026 Tidy Nest. Made for small homes and renters.</span>
          <span>
            Photos are for inspiration; product links point to the closest
            matching item.
          </span>
        </div>
      </div>
    </footer>
  );
}
