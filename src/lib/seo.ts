import type { Metadata } from "next";
import type { Project } from "@/data/portfolio";

// The primary domain: yusufaiman.me redirects here, so canonical URLs, the sitemap and schema all use www.
export const siteUrl = "https://www.yusufaiman.me";
export const hubUrl = "https://hub.yusufaiman.me";
export const siteName = "Yusuf Aiman";
export const defaultShareImage = `${siteUrl}/og-image.png`;
export const portraitImage = `${siteUrl}/logo.png`;
export const socialProfiles = [
  "https://www.linkedin.com/in/yusuf-aiman-2810562b9",
  "https://www.instagram.com/yusufaimxn/",
  hubUrl,
];

const baseKeywords = [
  "Yusuf Aiman",
  "full-stack developer",
  "software engineer",
  "technology entrepreneur",
  "web development",
  "mobile application development",
  "software projects",
  "business systems",
  "Cyberjaya",
  "Malaysia",
];

export function createPageMetadata({
  title,
  description,
  path,
  type = "website",
  noIndex = false,
  image,
  keywords = [],
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  noIndex?: boolean;
  /** Share image for this page (e.g. a project cover). Defaults to the site share image. */
  image?: { url: string; alt?: string; width?: number; height?: number };
  keywords?: string[];
}): Metadata {
  const url = new URL(path, siteUrl).toString();
  const shareImage = image
    ? { url: image.url, alt: image.alt || title, ...(image.width && image.height ? { width: image.width, height: image.height } : {}) }
    : { url: defaultShareImage, width: 1200, height: 630, alt: `${siteName} — ${title}` };

  return {
    title: { absolute: title },
    description,
    keywords: [...new Set([...keywords, ...baseKeywords])],
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: true } : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    openGraph: {
      title,
      description,
      url,
      siteName,
      type,
      locale: "en_MY",
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [shareImage.url],
    },
  };
}

export const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Yusuf Aiman",
  alternateName: "Muhammad Yusuf Aiman bin Mohamad Salleh",
  url: siteUrl,
  image: portraitImage,
  description: "Full-stack developer and software engineer in Cyberjaya, Malaysia, building web applications, mobile apps and business systems. Founder of Omni Systems Technology.",
  jobTitle: "Full-Stack Developer / Software Engineer",
  nationality: { "@type": "Country", name: "Malaysia" },
  email: "mailto:myusufaiman05@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Cyberjaya",
    addressRegion: "Selangor",
    addressCountry: "MY",
  },
  worksFor: { "@type": "Organization", name: "Omni Systems Technology" },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Multimedia University" },
    { "@type": "CollegeOrUniversity", name: "Management & Science University" },
  ],
  knowsAbout: ["Next.js", "React", "TypeScript", "Flutter", "Supabase", "Laravel", "Web Development", "Software Engineering"],
  sameAs: socialProfiles,
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteName,
  url: siteUrl,
  description: "Portfolio of Yusuf Aiman, a full-stack developer, software engineer, and technology entrepreneur based in Cyberjaya, Malaysia.",
  inLanguage: "en",
  publisher: { "@id": `${siteUrl}/#person` },
};

/** /about: a ProfilePage whose main entity is the person, which helps Google connect the name to this site. */
export function createProfilePageSchema(path: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: new URL(path, siteUrl).toString(),
    description,
    mainEntity: { "@id": `${siteUrl}/#person` },
    isPartOf: { "@id": `${siteUrl}/#website` },
  };
}

export function createBreadcrumbSchema(items: Array<{ name: string; path?: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: new URL(item.path, siteUrl).toString() } : {}),
    })),
  };
}

export function createProjectSchema(project: Project, description = project.description, year?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description,
    ...(project.coverImage ? { image: project.coverImage } : {}),
    ...(year?.match(/\b(19|20)\d{2}\b/) ? { dateCreated: year.match(/\b(19|20)\d{2}\b/)![0] } : {}),
    ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
    inLanguage: "en",
    url: new URL(`/projects/${project.slug}`, siteUrl).toString(),
    creator: { "@id": `${siteUrl}/#person` },
    isPartOf: { "@id": `${siteUrl}/#website` },
    genre: project.category,
    keywords: project.technologies,
    creativeWorkStatus: project.status,
  };
}
