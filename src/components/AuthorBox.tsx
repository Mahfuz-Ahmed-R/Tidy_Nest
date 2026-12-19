import Link from "next/link";

interface AuthorBoxProps {
  siteName: string;
  nicheLine: string;
}

export default function AuthorBox({ siteName, nicheLine }: AuthorBoxProps) {
  return (
    <aside className="author-box" aria-label="About the author">
      <div className="author-avatar" aria-hidden="true">
        MA
      </div>
      <div className="author-info">
        <div className="author-title">
          <strong>Mahfuz Ahmed</strong> · Editor at {siteName}
        </div>
        <p>{nicheLine}</p>
        <div className="author-links">
          <Link href="/about">About {siteName}</Link>
          <span aria-hidden="true">·</span>
          <Link href="/contact">Send feedback</Link>
        </div>
      </div>
    </aside>
  );
}
