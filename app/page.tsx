import Topbar from "@/components/sections/Topbar";
import Hero from "@/components/sections/Hero";
import Manifesto from "@/components/sections/Manifesto";
import Days from "@/components/sections/Days";
import RoomStatement from "@/components/sections/RoomStatement";
import How from "@/components/sections/How";
import DiarySection from "@/components/sections/DiarySection";
import Practical from "@/components/sections/Practical";
import CtaStrip from "@/components/sections/CtaStrip";
import Footer from "@/components/sections/Footer";
import SiteEffects from "@/components/SiteEffectsClient";
import TestModeBanner from "@/components/TestModeBanner";
import { getSiteData } from "@/lib/site-data";
import { isSectionHidden } from "@/lib/admin/sections";

// Rendered from the database at request time (content lives in Postgres now).
export const dynamic = "force-dynamic";

const pad = (n: number) => String(n).padStart(2, "0");

export default async function Home() {
  const { settings, map, contact, content, rateTiers } = await getSiteData();
  const hidden = settings.sectionsHidden;
  const show = (key: Parameters<typeof isSectionHidden>[1]) =>
    !isSectionHidden(hidden, key);

  const prices = rateTiers.map((t) => t.price).filter((p) => p > 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "StudioONE",
    description: content.meta?.description,
    url: content.meta?.canonical || process.env.NEXT_PUBLIC_SITE_URL,
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.phone ? { telephone: contact.phone } : {}),
    address: {
      "@type": "PostalAddress",
      addressLocality: "Hull",
      addressCountry: "GB",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: map.lat,
      longitude: map.lng,
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: `${pad(settings.openHour)}:00`,
      closes: `${pad(settings.closeHour)}:00`,
    },
    ...(prices.length
      ? {
          priceRange: `£${Math.min(...prices)}–£${Math.max(...prices)}`,
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* custom cursor — enhanced by SiteEffects on fine pointers */}
      <div className="cur" id="cur"></div>
      <div className="cur-ring" id="cur-ring"></div>

      {settings.testMode && <TestModeBanner />}

      <Topbar />

      <main id="top">
        <Hero />
        {show("manifesto") && <Manifesto />}
        {show("days") && <Days />}
        {show("roomStatement") && <RoomStatement />}
        {show("how") && <How />}
        <DiarySection />
        {show("practical") && <Practical />}
        {show("cta") && <CtaStrip />}
      </main>

      <Footer />

      <SiteEffects
        lat={map.lat}
        lng={map.lng}
        openHour={settings.openHour}
        closeHour={settings.closeHour}
      />
    </>
  );
}
