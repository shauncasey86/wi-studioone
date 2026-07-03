"use client";

import Link from "next/link";

// Public error boundary — keeps failures on-brand instead of the default screen.
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="error-page">
      <div className="frame">
        <p className="eyebrow">Something broke</p>
        <h1 className="error-title">
          That didn&apos;t <em>load.</em>
        </h1>
        <p className="error-lede">
          Sorry — something went wrong on our end. Try again, or head back to
          the studio.
        </p>
        <div className="error-actions">
          <button className="btn" type="button" onClick={reset}>
            Try again
          </button>
          <Link className="ghost" href="/">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
