import type { CSSProperties } from "react";
import type { Skill } from "@/data/portfolio";
import { getSkillIconDefinition } from "@/lib/skill-icons";

// A skill's logo, in its own colour: the logo uploaded in the admin when there is one,
// otherwise the brand mark for its icon key, otherwise a line icon.
export function SkillIcon({ skill, large = false }: { skill: Pick<Skill, "icon" | "logoUrl">; large?: boolean }) {
  const className = large ? "skill-icon skill-icon-large" : "skill-icon";
  if (skill.logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element -- logos come from Supabase Storage at any size
    return <span className={`${className} has-logo`} aria-hidden="true"><img src={skill.logoUrl} alt="" loading="lazy" decoding="async" /></span>;
  }
  const definition = getSkillIconDefinition(skill.icon);
  const style = { "--skill-icon-color": definition.color } as CSSProperties;
  if (definition.type === "brand") {
    return <span className={className} style={style} aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d={definition.icon.path} fill="currentColor" /></svg></span>;
  }
  const Icon = definition.icon;
  return <span className={className} style={style} aria-hidden="true"><Icon size={large ? 30 : 18} strokeWidth={1.8} /></span>;
}
