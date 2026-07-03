"use client";

import dynamic from "next/dynamic";

// Defer the GSAP + Lenis motion layer out of the initial bundle: it's pure
// progressive enhancement, so it loads client-side after the page is interactive.
const SiteEffects = dynamic(() => import("./SiteEffects"), { ssr: false });

export default SiteEffects;
