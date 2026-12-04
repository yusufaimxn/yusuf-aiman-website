import { Document, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import { skillCategories } from "@/data/portfolio";
import { getResume, type ResolvedResume } from "@/lib/content";

// /resume/pdf: the featured resume from the admin as a real A4 PDF, sent as a download.
// It follows the same standard order as the /resume page. Uploading a PDF in the Resume builder replaces it.
export const runtime = "nodejs";
export const revalidate = 60;

const SKILL_LABEL = new Map<string, string>(skillCategories.map((item) => [item.id, item.label]));
const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const lines = (value = "") => value.split("\n").map((line) => line.trim()).filter(Boolean);

const s = StyleSheet.create({
  page: { paddingTop: 40, paddingBottom: 44, paddingHorizontal: 46, fontFamily: "Helvetica", fontSize: 9.6, lineHeight: 1.45, color: "#111" },
  name: { fontFamily: "Helvetica-Bold", fontSize: 21, lineHeight: 1.15, letterSpacing: -0.4 },
  headline: { marginTop: 4, fontSize: 11, lineHeight: 1.3, color: "#333" },
  contact: { flexDirection: "row", flexWrap: "wrap", marginTop: 7, fontSize: 8.8, color: "#444" },
  contactItem: { color: "#444", textDecoration: "none" },
  dot: { marginHorizontal: 5, color: "#999" },
  head: { paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: "#111" },
  section: { marginTop: 13 },
  sectionTitle: { marginBottom: 6, paddingBottom: 3, borderBottomWidth: 0.6, borderBottomColor: "#bbb", fontFamily: "Helvetica-Bold", fontSize: 9, letterSpacing: 1.1, textTransform: "uppercase" },
  entry: { marginBottom: 7 },
  entryHead: { flexDirection: "row", justifyContent: "space-between" },
  entryTitle: { fontFamily: "Helvetica-Bold", fontSize: 10.2 },
  entrySide: { fontSize: 8.8, color: "#555" },
  entrySub: { color: "#444", fontSize: 9.2 },
  bullet: { flexDirection: "row", marginTop: 1.5, paddingLeft: 4 },
  bulletMark: { width: 9 },
  bulletText: { flex: 1 },
  row: { flexDirection: "row", marginBottom: 2.5 },
  rowLabel: { width: 120, fontFamily: "Helvetica-Bold", fontSize: 9.2 },
  rowValue: { flex: 1 },
});

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <View style={s.section}><Text style={s.sectionTitle} minPresenceAhead={40}>{title}</Text>{children}</View>;
}

function Entry({ title, sub, side, bullets, text }: { title: string; sub?: string; side?: string; bullets?: string[]; text?: string }) {
  return <View style={s.entry} wrap={false}>
    <View style={s.entryHead}><Text style={s.entryTitle}>{title}</Text>{side ? <Text style={s.entrySide}>{side}</Text> : null}</View>
    {sub ? <Text style={s.entrySub}>{sub}</Text> : null}
    {bullets && bullets.length > 0
      ? bullets.map((bullet, i) => <View key={i} style={s.bullet}><Text style={s.bulletMark}>•</Text><Text style={s.bulletText}>{bullet}</Text></View>)
      : text ? <Text style={{ marginTop: 2 }}>{text}</Text> : null}
  </View>;
}

function ResumeDocument({ resume }: { resume: ResolvedResume }) {
  const contact = [
    resume.location && { label: resume.location },
    resume.email && { label: resume.email, href: `mailto:${resume.email}` },
    resume.phone && { label: resume.phone, href: `tel:${resume.phone.replace(/\s+/g, "")}` },
    resume.website && { label: host(resume.website), href: resume.website },
    resume.linkedin && { label: host(resume.linkedin), href: resume.linkedin },
    resume.github && { label: host(resume.github), href: resume.github },
  ].filter(Boolean) as { label: string; href?: string }[];

  return <Document title={`${resume.fullName} — Resume`} author={resume.fullName} subject={resume.headline}>
    <Page size="A4" style={s.page}>
      <View style={s.head}>
        <Text style={s.name}>{resume.fullName}</Text>
        {resume.headline ? <Text style={s.headline}>{resume.headline}</Text> : null}
        <View style={s.contact}>{contact.map((item, i) => <View key={item.label} style={{ flexDirection: "row" }}>
          {i > 0 ? <Text style={s.dot}>·</Text> : null}
          {item.href ? <Link src={item.href} style={s.contactItem}>{item.label}</Link> : <Text>{item.label}</Text>}
        </View>)}</View>
      </View>

      {resume.summary ? <Section title="Summary"><Text>{resume.summary}</Text></Section> : null}

      {resume.experiences.length > 0 && <Section title="Experience">
        {resume.experiences.map(({ item, bullets }) => <Entry key={item.slug} title={item.title} sub={item.organisation} side={item.period || (item.isCurrent ? "Present" : "")} bullets={bullets} text={item.description} />)}
      </Section>}

      {resume.projects.length > 0 && <Section title="Projects">
        {resume.projects.map(({ item, bullets }) => <Entry key={item.slug} title={item.name}
          sub={[item.category, item.technologies.slice(0, 5).join(", ")].filter(Boolean).join(" · ")}
          side={item.status === "Completed" ? "" : item.status} bullets={bullets} text={item.description} />)}
      </Section>}

      {resume.education.length > 0 && <Section title="Education">
        {resume.education.map((item, i) => <Entry key={i} title={item.title} sub={item.subtitle} side={item.meta} bullets={lines(item.text)} />)}
      </Section>}

      {resume.skillGroups.length > 0 && <Section title="Skills">
        {resume.skillGroups.map((group) => <View key={group.category} style={s.row} wrap={false}>
          <Text style={s.rowLabel}>{SKILL_LABEL.get(group.category) ?? group.category}</Text>
          <Text style={s.rowValue}>{group.skills.map((item) => item.name).join(", ")}</Text>
        </View>)}
      </Section>}

      {resume.achievements.length > 0 && <Section title="Achievements">
        {resume.achievements.map((item) => <View key={item.slug} style={s.entryHead} wrap={false}>
          <Text style={{ flex: 1 }}><Text style={{ fontFamily: "Helvetica-Bold" }}>{item.title}</Text>{item.organisation ? ` — ${item.organisation}` : ""}</Text>
          {item.year ? <Text style={s.entrySide}>{item.year}</Text> : null}
        </View>)}
      </Section>}

      {resume.additional.length > 0 && <Section title="Additional">
        {resume.additional.map((item, i) => <View key={i} style={s.row} wrap={false}><Text style={s.rowLabel}>{item.title}</Text><Text style={s.rowValue}>{item.text}</Text></View>)}
      </Section>}

    </Page>
  </Document>;
}

export async function GET() {
  const resume = await getResume();
  const buffer = await renderToBuffer(<ResumeDocument resume={resume} />);
  const fileName = `${resume.fullName.replace(/[^A-Za-z0-9]+/g, "_")}_Resume.pdf`;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
