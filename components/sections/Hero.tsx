import { Fragment } from "react";
import { getSiteData } from "@/lib/site-data";
import { rich } from "@/lib/richtext";

export default async function Hero() {
  const { content, heroEyebrows, settings } = await getSiteData();
  const { hero } = content;
  const pad = (n: number) => String(n).padStart(2, "0");
  const openLabel = `${pad(settings.openHour)}:00`;
  const closeLabel = `${pad(settings.closeHour)}:00`;

  // Optional full-width photo behind the translucent colour wash. bgOverlay is
  // 0–100 (wash opacity); we clamp it to a 0–1 fraction for the CSS var.
  const bgImage = hero.bgImage?.trim();
  const overlay = (() => {
    const n = Number(hero.bgOverlay?.trim());
    return Number.isFinite(n) && hero.bgOverlay?.trim()
      ? Math.min(1, Math.max(0, n / 100))
      : undefined;
  })();
  const heroStyle =
    overlay !== undefined
      ? ({ "--hero-overlay": String(overlay) } as React.CSSProperties)
      : undefined;

  return (
    <section
      className="hero"
      aria-labelledby="hero-title"
      data-bg={bgImage ? "" : undefined}
      style={heroStyle}
    >
      {bgImage && (
        <div
          className="hero-bg"
          aria-hidden="true"
          style={{
            backgroundImage: `url("${bgImage.replace(/["\\\n\r]/g, "")}")`,
          }}
        />
      )}
      <div className="hero-inner">
        <div className="frame">
          <div className="hero-grid">
            <div>
              <div className="hero-eyebrow eyebrow r-fade">
                {heroEyebrows.map((e, i) => (
                  <Fragment key={e.id}>
                    {i > 0 && <span className="ln"></span>}
                    <span>{e.text}</span>
                  </Fragment>
                ))}
              </div>
              <h1 className="hero-title" id="hero-title">
                {hero.titleLines.map((line, i) => (
                  <span className="row" key={i}>
                    <span>{rich(line)}</span>
                  </span>
                ))}
              </h1>
              <p className="hero-sub r-fade">{hero.sub}</p>
              <div className="hero-foot r-fade">
                <div className="price">
                  <div className="n">
                    {hero.price.amount}
                    <span className="u">{hero.price.unit}</span>
                  </div>
                  <div className="fine">{hero.price.fine}</div>
                </div>
                <a
                  href={hero.cta.target}
                  className="hero-cta"
                  data-cur={hero.cta.cur ?? undefined}
                >
                  {hero.cta.label} <span className="ar">→</span>
                </a>
              </div>
            </div>

            {/* the day-arc — skeleton; SiteEffects draws it */}
            <div className="arc-wrap r-fade">
              <svg
                id="arc"
                viewBox="0 0 880 510"
                role="img"
                aria-labelledby="arc-title"
              >
                <title id="arc-title">
                  Today&apos;s open hours, {openLabel} to {closeLabel}, with the
                  current time marked
                </title>
                <line
                  className="arc-base"
                  x1="60"
                  y1="470"
                  x2="820"
                  y2="470"
                ></line>
                <path id="arc-daylight" className="arc-daylight"></path>
                <g id="arc-ticks"></g>
                <g id="arc-suntimes"></g>
                <path id="arc-track" className="arc-track"></path>
                <g id="arc-booked-g"></g>
                <path id="arc-elapsed" className="arc-elapsed"></path>
                <g id="arc-sun"></g>
                <text className="arc-lab" x="60" y="494" textAnchor="start">
                  {openLabel}
                </text>
                <text className="arc-lab" x="820" y="494" textAnchor="end">
                  {closeLabel}
                </text>
              </svg>
              <span className="arc-cap" id="arc-cap">
                the day, open to close
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
