// Experience entries for the Work catalogue. Live content comes from Supabase (managed in the admin);
// this list is the fallback and the source of the first seed. Keep it free of imports so the seed script can load it.

export type Experience = {
  slug: string;
  title: string;
  organisation: string;
  category: string;
  period: string;
  isCurrent: boolean;
  description: string;
  skills: string[];
  logoUrl?: string;
  linkUrl?: string;
  featured: boolean;
};

export const experiences: Experience[] = [
  {
    slug: "omni-systems-founder",
    title: "Founder & Software Developer",
    organisation: "Omni Systems Technology",
    category: "Professional",
    period: "January 2026 — Present",
    isCurrent: true,
    description: "Founded and manage a technology solutions business building websites, web and mobile applications, and integrated business systems.",
    skills: ["Next.js", "React", "TypeScript", "Flutter", "Supabase", "Laravel"],
    featured: true,
  },
  {
    slug: "mymedikal-digital-marketing",
    title: "Digital Marketing",
    organisation: "MyMedikal Healthcare",
    category: "Professional",
    period: "February 2023 — April 2024",
    isCurrent: false,
    description: "Worked across digital campaigns, website development, content, SEO, and online customer acquisition for a healthcare business.",
    skills: ["SEO", "Meta Ads", "Google Ads", "TikTok Ads", "Content Marketing"],
    featured: false,
  },
  {
    slug: "poliklinik-mymedik-marketing-agent",
    title: "Marketing Agent",
    organisation: "Poliklinik MyMedik",
    category: "Professional",
    period: "April 2022 — January 2023",
    isCurrent: false,
    description: "Supported digital marketing campaigns, promotional activities, and online communication for a healthcare environment.",
    skills: ["Social Media Marketing", "Content Creation", "Marketing Communication"],
    featured: false,
  },
  {
    slug: "independent-business-ventures",
    title: "Independent Business Ventures",
    organisation: "Self-initiated",
    category: "Entrepreneurship",
    period: "Before 2026",
    isCurrent: false,
    description: "Explored more than 12 ventures across digital products, online services, and physical retail before founding Omni Systems Technology.",
    skills: ["Sales & Marketing", "Customer Acquisition", "Business Operations"],
    featured: false,
  },
  {
    slug: "pepias-deputy-chairman",
    title: "Deputy Chairman",
    organisation: "PEPIAS",
    category: "Leadership",
    period: "",
    isCurrent: false,
    description: "Organisational leadership, programme planning, community engagement, and team coordination.",
    skills: ["Coordination", "Communication", "Planning"],
    featured: false,
  },
  {
    slug: "mmu-event-chairman",
    title: "University Event Chairman",
    organisation: "Multimedia University",
    category: "Leadership",
    period: "",
    isCurrent: false,
    description: "Led student programmes including Tangan Kita Bahasa Kita, a beach cleanup CSR programme, an elderly home charity visit, and Developer Talk.",
    skills: ["Event planning", "Team coordination", "Delivery"],
    featured: false,
  },
  {
    slug: "msu-student-leadership",
    title: "Student Leadership",
    organisation: "Management & Science University",
    category: "Leadership",
    period: "",
    isCurrent: false,
    description: "Took part in student representative activities, university programmes, and extracurricular leadership.",
    skills: ["Representation", "Collaboration", "Initiative"],
    featured: false,
  },
];
