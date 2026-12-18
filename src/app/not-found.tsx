import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap">
      <div className="page" style={{ textAlign: "center", paddingTop: 60 }}>
        <h1>That page is not in this nest</h1>
        <p>The link may be old, or the page moved while we were tidying up.</p>
        <p>
          <Link className="btn" href="/">
            Back to all ideas
          </Link>
        </p>
      </div>
    </div>
  );
}
