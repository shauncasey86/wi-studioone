"use client";

// Admin error boundary — a page throw (e.g. a missing settings row) stays inside
// the CMS shell with a retry, instead of the default unstyled error screen.
export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section aria-labelledby="admin-error-h">
      <h1 id="admin-error-h">Something went wrong.</h1>
      <p className="admin-lede">
        The admin couldn&apos;t load that. Try again, or return to the
        dashboard.
      </p>
      <div className="row stack">
        <button className="btn" type="button" onClick={reset}>
          Try again
        </button>
        <a className="ghost" href="/admin">
          Dashboard
        </a>
      </div>
    </section>
  );
}
