import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageTransition } from "@/components/motion/PageTransition";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { StructuredData } from "@/components/seo/StructuredData";
import { personSchema, siteName, siteUrl, websiteSchema } from "@/lib/seo";
import { getProjects, getPublicSkills } from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Yusuf Aiman | Full-Stack Developer & Software Engineer",
    template: "%s | Yusuf Aiman",
  },
  applicationName: "Yusuf Aiman Portfolio",
  authors: [{ name: "Yusuf Aiman", url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  description: "Explore the portfolio of Yusuf Aiman, a full-stack developer and software engineer based in Cyberjaya, Malaysia. Discover web applications, mobile projects, technical skills, experience, and digital products.",
  keywords: ["Yusuf Aiman", "full-stack developer", "software engineer", "technology entrepreneur", "Cyberjaya", "Malaysia"],
  alternates: { canonical: siteUrl },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Yusuf Aiman | Full-Stack Developer & Software Engineer",
    description: "Explore Yusuf Aiman's software development portfolio, featuring web applications, mobile projects, business systems, technical skills, and professional experience.",
    url: siteUrl,
    siteName,
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Yusuf Aiman — Full-Stack Developer and Software Engineer" }],
  },
  twitter: { card: "summary_large_image", title: "Yusuf Aiman | Full-Stack Developer & Software Engineer", description: "Explore Yusuf Aiman's software development portfolio, featuring web applications, mobile projects, business systems, technical skills, and professional experience.", images: ["/opengraph-image"] },
  icons: { icon: [{ url: "/icon.png", type: "image/png" }, { url: "/favicon.ico", type: "image/x-icon" }], apple: [{ url: "/apple-icon.png", type: "image/png" }] },
  manifest: "/manifest.webmanifest",
};

// Same theme key as the hub and admin. Runs before paint so the saved theme never flashes.
const themeScript = `try{var t=localStorage.getItem("yusuf-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [projects, skills] = await Promise.all([getProjects(), getPublicSkills()]);
  // Only what the header search needs, to keep the client payload small.
  const searchIndex = {
    projects: projects.map(({ slug, name, category, coverImage }) => ({ slug, name, category, coverImage })),
    skills: skills.map(({ name, primaryCategory }) => ({ name, primaryCategory })),
  };
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body><StructuredData data={[{ ...personSchema, "@id": `${siteUrl}/#person` }, { ...websiteSchema, "@id": `${siteUrl}/#website` }]} /><div className="site-shell"><ScrollProgress /><SiteHeader searchIndex={searchIndex} /><PageTransition>{children}</PageTransition><SiteFooter /></div></body></html>;
}
