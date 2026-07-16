import { getSiteData } from "@/lib/site-data";
import { hiddenAnchors } from "@/lib/admin/sections";

const pad = (n: number) => String(n).padStart(2, "0");

export default async function Topbar() {
  const { content, navItems, settings } = await getSiteData();
  const { brand } = content;
  const status = `Open · ${pad(settings.openHour)}:00–${pad(settings.closeHour)}:00`;
  const logo = brand.logoUrl?.trim();
  const logoHeight = brand.logoHeight?.trim();
  // Drop nav links that point at a section the owner has parked, so the nav
  // always matches what's actually on the page.
  const dropped = hiddenAnchors(settings.sectionsHidden);
  const nav = navItems.filter((n) => !dropped.has(n.anchor));

  return (
    <header className="bar" role="banner">
      <div className="frame">
        <a className="mark" href="#top" aria-label="StudioONE — home">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="mark-logo"
              src={logo}
              alt={brand.logoAlt?.trim() || "StudioONE"}
              style={
                logoHeight
                  ? ({ "--logo-h": `${logoHeight}px` } as React.CSSProperties)
                  : undefined
              }
            />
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
