// Shown while a force-dynamic admin page streams from the server.
export default function Loading() {
  return (
    <p className="admin-empty" role="status" aria-live="polite">
      Loading…
    </p>
  );
}
