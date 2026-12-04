// The About page, as a list of sections. Live content comes from Supabase (`about_sections`, managed in the admin);
// this list is the fallback and the source of the first seed. Keep it free of imports so the seed script can load it.
//
// Kinds:
//   hero      title, body (one paragraph), items = stats { title: value, meta: label }
//   text      title, body (paragraphs separated by a blank line)
//   facts     title, items { title: label, text: value }
//   timeline  title, items { meta: period, title, subtitle, text }
//   list      title, body (optional intro), items { title, text }
// In titles, wrap words in *asterisks* for the italic accent.

export type AboutKind = "hero" | "text" | "facts" | "timeline" | "list";
export type AboutItem = { title: string; meta?: string; subtitle?: string; text?: string };
export type AboutSection = { slug: string; kind: AboutKind; eyebrow: string; title: string; body: string; items: AboutItem[] };

export const aboutSections: AboutSection[] = [
  {
    slug: "hero",
    kind: "hero",
    eyebrow: "About",
    title: "Hi, I'm *Yusuf.*",
    body: "Full-stack developer, technology entrepreneur and Information Technology undergraduate in Cyberjaya, Malaysia. Curious by nature, intentional by practice.",
    items: [
      { title: "12+", meta: "Ventures explored" },
      { title: "30", meta: "Juz memorised" },
      { title: "2026", meta: "Omni Systems founded" },
    ],
  },
  {
    slug: "story",
    kind: "text",
    eyebrow: "Story",
    title: "More than just a developer.",
    body: [
      "My journey has never followed a single path. I started with Islamic education and science before pursuing medical science and eventually discovering my passion for information technology.",
      "Along the way, I explored entrepreneurship, digital marketing, creative work and leadership. Each experience taught me something different about people, systems, communication and problem-solving.",
      "Today, I bring those perspectives together as a full-stack developer and founder of Omni Systems Technology, where I build digital products and practical technology solutions.",
      "I believe good software is not simply about writing code. It's about understanding problems, making thoughtful decisions, and building something that genuinely helps people.",
    ].join("\n\n"),
    items: [],
  },
  {
    slug: "at-a-glance",
    kind: "facts",
    eyebrow: "At a glance",
    title: "The short version.",
    body: "",
    items: [
      { title: "Based in", text: "Cyberjaya, Selangor, Malaysia" },
      { title: "Currently", text: "Founder & Software Developer, Omni Systems Technology" },
      { title: "Studying", text: "Bachelor of Information Technology (Information Systems), Multimedia University" },
      { title: "Focus", text: "Full-stack web applications, mobile apps and business systems" },
      { title: "Background", text: "Islamic education, medical science, digital marketing and entrepreneurship" },
    ],
  },
  {
    slug: "journey",
    kind: "timeline",
    eyebrow: "Journey",
    title: "An unconventional path into *technology.*",
    body: "",
    items: [
      { meta: "2018 — 2023", title: "Sekolah Bina Insan (SBI)", subtitle: "Islamic Education & Science", text: "Studied science alongside Islamic subjects and memorised 30 juz, building discipline, curiosity and a strong foundation for learning." },
      { meta: "2023 — 2024", title: "Management & Science University (MSU)", subtitle: "Foundation in Medical Science", text: "Pursued medical science as a scholarship recipient, made the Dean's List and took part in student leadership." },
      { meta: "2024 — Present", title: "Multimedia University (MMU)", subtitle: "Bachelor of Information Technology (Information Systems) with Honours", text: "Developing expertise in software engineering, information systems, databases and business technology. Dean's List and an entrepreneurship grant recipient." },
      { meta: "2026 — Present", title: "Omni Systems Technology", subtitle: "Founder & Software Developer", text: "A technology business building websites, web and mobile applications, and digital systems for businesses." },
    ],
  },
  {
    slug: "builder-mindset",
    kind: "text",
    eyebrow: "How I work",
    title: "I learn by building.",
    body: [
      "I've always been drawn to creating things, whether it's a digital product, a business idea, a marketing campaign or a software system.",
      "Over the years I've explored more than 12 business ventures across digital products, services and retail. They taught me how to recognise opportunities, talk to customers, test ideas and take responsibility for outcomes.",
      "That same mindset shapes how I build software today: practical projects, real problems, and steady improvement through iteration.",
    ].join("\n\n"),
    items: [],
  },
  {
    slug: "what-i-build",
    kind: "list",
    eyebrow: "What I build",
    title: "Turning ideas into working systems.",
    body: "",
    items: [
      { title: "Full-stack web development", text: "Responsive, database-driven web applications built with modern technologies." },
      { title: "Mobile applications", text: "Mobile experiences built with Flutter and integrated backend services." },
      { title: "Business systems & automation", text: "Connected workflows that simplify business operations." },
      { title: "Product development", text: "Taking ideas to structured digital products through planning and implementation." },
      { title: "UI/UX & interface design", text: "Interfaces that balance visual quality, usability and function." },
      { title: "AI & digital innovation", text: "AI-assisted workflows and intelligent digital products." },
    ],
  },
  {
    slug: "beyond-technology",
    kind: "list",
    eyebrow: "Beyond technology",
    title: "Different experiences. *One perspective.*",
    body: "",
    items: [
      { title: "Entrepreneurship", text: "Exploring businesses, understanding customers and turning ideas into practical ventures." },
      { title: "Digital marketing", text: "Advertising, content, campaigns, SEO and digital growth strategy." },
      { title: "Leadership", text: "Coordinating teams, university programmes and community initiatives." },
      { title: "Creative work", text: "Design, video production, branding and digital storytelling." },
    ],
  },
  {
    slug: "principles",
    kind: "list",
    eyebrow: "Principles",
    title: "The principles behind my work.",
    body: "",
    items: [
      { title: "Clarity over complexity", text: "Make the important thing easier to understand." },
      { title: "Execution over theory", text: "Ideas become useful when they meet the real world." },
      { title: "Consistency over intensity", text: "Small, deliberate progress compounds over time." },
      { title: "Learning through practice", text: "Every build is a chance to sharpen the craft." },
      { title: "Ownership & responsibility", text: "Care about the result, not just the task." },
      { title: "Continuous improvement", text: "Keep refining the system, the work and the thinking." },
      { title: "Respect & collaboration", text: "Good work gets stronger when people feel heard." },
      { title: "Growth with humility", text: "Stay curious, listen well and keep improving." },
    ],
  },
  {
    slug: "whats-next",
    kind: "text",
    eyebrow: "What's next",
    title: "Still learning. *Always building.*",
    body: "I don't see technology as a destination. I see it as a way to keep learning, solving problems and creating meaningful opportunities.",
    items: [],
  },
];
