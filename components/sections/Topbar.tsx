import { getSiteData } from "@/lib/site-data";
import { hiddenAnchors, anchorRank } from "@/lib/admin/sections";

const pad = (n: number) => String(n).padStart(2, "0");

export default async function Topbar() {
  const { content, navItems, settings } = await getSiteData();
  const { brand } = content;
  const status = `Open · ${pad(settings.openHour)}:00–${pad(settings.closeHour)}:00`;
  const logo = brand.logoUrl?.trim();
  const logoPinned = brand.logoUrlPinned?.trim();
  const logoHeight = brand.logoHeight?.trim();
  const logoAlt = brand.logoAlt?.trim() || "StudioONE";
  const logoStyle = logoHeight
    ? ({ "--logo-h": `${logoHeight}px` } as React.CSSProperties)
    : undefined;
  // Drop nav links that point at a parked section, and order the rest by where
  // their section sits on the page, so the nav always matches the page. Unknown
  // anchors (custom links) keep their saved order at the end (stable sort).
  const dropped = hiddenAnchors(settings.sectionsHidden);
  const nav = navItems
    .filter((n) => !dropped.has(n.anchor))
    .sort((a, b) => anchorRank(a.anchor) - anchorRank(b.anchor));

  return (
    <header className="bar" role="banner">
      <div className="frame">
        <a
          className="mark"
          href="#top"
          aria-label="StudioONE — home"
          data-haspin={logo && logoPinned ? "" : undefined}
        >
          {logo ? (
            <>
              {/* light version — over the dark hero; also used in the footer */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="mark-logo mark-logo--top"
                src={logo}
                alt={logoAlt}
                style={logoStyle}
              />
              {logoPinned && (
                // dark version — shown once the header pins onto the pale bar
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="mark-logo mark-logo--pin"
                  src={logoPinned}
                  alt=""
                  aria-hidden="true"
                  style={logoStyle}
                />
              )}
            </>
          ) : (
            <>
              {brand.lead}
              <span className="hr">{brand.mark}</span>
            </>
          )}
        </a>
        <nav id="primary-nav" aria-label="Primary">
          {nav.map((n) => (
            <a key={n.id} href={n.anchor} data-cur={n.cur ?? undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        <span className="status">
          <span id="status">{status}</span>
        </span>
        <button
          type="button"
          className="bar-toggle"
          id="bar-toggle"
          aria-label="Open menu"
          aria-expanded="false"
          aria-controls="primary-nav"
        >
          <span className="bar-bars" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
      </div>
    </header>
  );
}
