// The resume shown at /resume. Live resumes are built in the admin (Resume builder, table `resumes`);
// the one marked Featured is shown. This one is the fallback and the source of the first seed.
// Keep it free of imports so the seed script can load it.
//
// Experience, projects, achievements and skills are picked from the site's own content by slug.
// Experience and projects can carry resume-specific bullet points.

export type ResumeEntry = { slug: string; bullets: string[] };
/** education: meta = period, title = qualification, subtitle = institution, text = details (one per line).
 *  additional: title = label, text = value. */
export type ResumeInfo = { title: string; meta?: string; subtitle?: string; text?: string };

export type ResumeData = {
  slug: string;
  title: string;
  fullName: string;
  headline: string;
  location: string;
  email: string;
  phone: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
  experiences: ResumeEntry[];
  projects: ResumeEntry[];
  achievements: string[];
  skills: string[];
  education: ResumeInfo[];
  additional: ResumeInfo[];
  pdfUrl?: string;
  updatedAt?: string;
};

export const fallbackResume: ResumeData = {
  slug: "software-developer-2026",
  title: "Software Developer — October 2026",
  fullName: "Muhammad Yusuf Aiman bin Mohamad Salleh",
  headline: "Full-Stack Developer · Software Engineer",
  location: "Cyberjaya, Selangor, Malaysia",
  email: "myusufaiman05@gmail.com",
  phone: "",
  website: "https://yusufaiman.me",
  linkedin: "https://www.linkedin.com/in/yusuf-aiman-2810562b9",
  github: "",
  summary: "Information Technology undergraduate specialising in Information Systems at Multimedia University, with hands-on experience developing web applications, mobile applications and integrated business management systems. Founder of Omni Systems Technology, designing and building digital products with Next.js, React, TypeScript, Flutter, Laravel and Supabase. Experienced across frontend and backend development, database integration, authentication, system workflows and interface design, with a background in digital marketing, entrepreneurship and leadership that brings a business perspective to technical work.",
  experiences: [
    {
      slug: "omni-systems-founder",
      bullets: [
        "Design and develop full-stack web applications and business management systems.",
        "Build responsive user interfaces, database-driven applications, authentication systems and integrated business workflows.",
        "Develop software products supporting project management, CRM, financial operations and automation.",
        "Manage development from requirements gathering and planning to implementation, testing and deployment.",
        "Coordinate product development, client requirements and business operations.",
      ],
    },
    {
      slug: "mymedikal-digital-marketing",
      bullets: [
        "Managed digital marketing initiatives across social media and advertising platforms.",
        "Supported website development, landing pages, SEO and digital customer acquisition.",
        "Created marketing content and conversion-focused campaigns, and analysed campaign performance.",
      ],
    },
    {
      slug: "poliklinik-mymedik-marketing-agent",
      bullets: [
        "Supported digital marketing campaigns and promotional activities.",
        "Produced social media content and marketing materials.",
      ],
    },
  ],
  projects: [
    {
      slug: "omni-systems-internal",
      bullets: [
        "Developed an integrated platform connecting projects, CRM, tasks, finance and documentation.",
        "Implemented database-driven modules, authentication and role-based interfaces.",
        "Designed responsive dashboards, data visualisation and reusable UI components.",
      ],
    },
    {
      slug: "mymedik-mobile-application",
      bullets: [
        "Developed a cross-platform mobile application for healthcare education.",
        "Integrated authentication, learning content, assessments, events, attendance and notifications.",
        "Prepared Android builds, testing and distribution.",
      ],
    },
    {
      slug: "octomations",
      bullets: [
        "Developed a modular business management web application covering financial processes and reporting.",
        "Designed responsive interfaces and reusable components backed by structured data.",
      ],
    },
    {
      slug: "kentra",
      bullets: [
        "Developed a digital workspace integrating AI-assisted productivity.",
        "Built workspace, project, file and activity interfaces with database-backed features.",
      ],
    },
  ],
  achievements: ["deans-list-mmu", "deans-list-msu", "entrepreneurship-grant", "scholarship-recipient", "pepias-deputy-chairman", "university-event-chairman", "hafiz-al-quran"],
  skills: [
    "javascript", "typescript", "php", "dart", "html5", "css3",
    "react", "nextjs", "tailwind-css", "responsive-web-design", "component-architecture",
    "laravel", "supabase", "rest-api-integration", "backend-development",
    "postgresql", "database-management",
    "flutter", "mobile-application-development",
    "git", "github", "visual-studio-code", "vercel",
    "system-planning", "software-development", "technical-documentation",
    "figma", "canva", "ai-assisted-development",
  ],
  education: [
    {
      meta: "2024 — Present",
      title: "Bachelor of Information Technology (Information Systems) with Honours",
      subtitle: "Multimedia University (MMU), Cyberjaya",
      text: "Information systems, software development, databases and business information technology.\nDean's List; university entrepreneurship grant recipient.",
    },
    {
      meta: "2023 — 2024",
      title: "Foundation in Medical Science",
      subtitle: "Management & Science University (MSU)",
      text: "Scholarship recipient; Dean's List.\nStudent leadership and university programmes.",
    },
  ],
  additional: [
    { title: "Languages", text: "Malay (native), English (intermediate), Arabic (beginner)" },
    { title: "Digital marketing", text: "SEO, Google Ads, Meta Ads, TikTok Ads, content marketing, marketing analytics" },
    { title: "Business & leadership", text: "Entrepreneurship, project management, team leadership, public speaking" },
  ],
};
