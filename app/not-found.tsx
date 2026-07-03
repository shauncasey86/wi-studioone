import Link from "next/link";

// Public 404 — on-brand, keeps people one click from the studio.
export default function NotFound() {
  return (
    <main className="error-page">
      <div className="frame">
        <p className="eyebrow">404</p>
        <h1 className="error-title">
          Nothing <em>here.</em>
        </h1>
        <p className="error-lede">
          That page doesn&apos;t exist — the studio&apos;s still one room,
          though.
        </p>
        <div className="error-actions">
          <Link className="btn" href="/">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
