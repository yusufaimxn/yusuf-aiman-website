import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

// Production lets everything be crawled except the API (Google needs /_next/ to render pages).
// Preview deployments are kept out of search.
export default function robots(): MetadataRoute.Robots {
  const isProduction = process.env.VERCEL_ENV === "production" || (!process.env.VERCEL_ENV && process.env.NODE_ENV === "production");
  if (!isProduction) return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/"] }, sitemap: `${siteUrl}/sitemap.xml` };
}
