"use client";

// Catches errors in the root layout itself. It replaces the whole document, so
// it can't rely on globals.css — styles are inlined and self-contained.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en-GB">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#221a13",
          color: "#ece4d3",
          fontFamily: "Georgia, 'Times New Roman', serif",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 400, margin: 0 }}>
            Something broke.
          </h1>
          <p style={{ color: "#b8ad95", marginTop: "0.75rem" }}>
            Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              padding: "0.9rem 1.5rem",
              background: "#d98324",
              color: "#181009",
              border: 0,
              cursor: "pointer",
              font: "inherit",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              fontSize: "0.8rem",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
