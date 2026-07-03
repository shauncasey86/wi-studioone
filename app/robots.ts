import type { MetadataRoute } from "next";

// Keep the private admin panel (and its login) out of search indexes.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/admin" },
  };
}
