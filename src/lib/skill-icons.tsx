import type { LucideIcon } from "lucide-react";
import {
  Accessibility,
  BatteryCharging,
  Bot,
  Boxes,
  BriefcaseBusiness,
  Cable,
  ChartColumn,
  ClipboardList,
  Clapperboard,
  Code2,
  Component,
  Database,
  FileCode2,
  FileText,
  ListTodo,
  ListChecks,
  Megaphone,
  Mic,
  MonitorSmartphone,
  MousePointer2,
  Palette,
  PanelsTopLeft,
  Route,
  Server,
  ShieldCheck,
  Smartphone,
  UsersRound,
  Workflow,
} from "lucide-react";
import {
  siAndroid,
  siCss,
  siDart,
  siFigma,
  siFlutter,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siLaravel,
  siNextdotjs,
  siPhp,
  siPostgresql,
  siReact,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  type SimpleIcon,
} from "simple-icons";

export type SkillIconDefinition =
  | { type: "brand"; icon: SimpleIcon; color: string }
  | { type: "lucide"; icon: LucideIcon; color: string };

const brand = (icon: SimpleIcon, color = `#${icon.hex}`): SkillIconDefinition => ({ type: "brand", icon, color });
// Capabilities have no brand colour: each gets one from this palette, picked from its key so it never changes.
const capability = (icon: LucideIcon, color = ""): SkillIconDefinition => ({ type: "lucide", icon, color });
const PALETTE = ["#2563EB", "#7C3AED", "#DB2777", "#EA580C", "#059669", "#0891B2", "#CA8A04", "#DC2626", "#4F46E5", "#0D9488"];
const paletteFor = (key: string) => PALETTE[[...key].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7) % PALETTE.length];
// Marks whose brand colour is black or white use the text colour, so they show in both themes.
const INK = "var(--fg)";

export const skillIconRegistry: Record<string, SkillIconDefinition> = {
  javascript: brand(siJavascript),
  typescript: brand(siTypescript),
  php: brand(siPhp),
  dart: brand(siDart),
  html5: brand(siHtml5),
  css3: brand(siCss),
  react: brand(siReact),
  nextjs: brand(siNextdotjs, INK),
  "tailwind-css": brand(siTailwindcss),
  laravel: brand(siLaravel),
  supabase: brand(siSupabase),
  flutter: brand(siFlutter),
  "backend-development": capability(Server),
  "database-management": capability(Database),
  "system-planning": capability(ClipboardList),
  "mobile-application-development": capability(Smartphone),
  "software-development": capability(Code2),
  "product-development": capability(Boxes),
  "technical-documentation": capability(FileCode2),
  "responsive-web-design": capability(MonitorSmartphone),
  "component-architecture": capability(Boxes),
  "form-validation": capability(ListChecks),
  "dynamic-routing": capability(Route),
  "web-accessibility": capability(Accessibility),
  "visual-studio-code": capability(Code2),
  vercel: brand(siVercel, INK),
  git: brand(siGit),
  github: brand(siGithub, INK),
  figma: brand(siFigma),
  "ui-ux-design": capability(MousePointer2),
  "design-systems": capability(Component),
  chatgpt: capability(Bot),
  "digital-marketing": capability(Megaphone),
  analytics: capability(ChartColumn),
  "content-creation": capability(FileText),
  canva: capability(Palette),
  capcut: capability(Clapperboard),
  entrepreneurship: capability(BriefcaseBusiness),
  leadership: capability(UsersRound),
  "public-speaking": capability(Mic),
  "project-management": capability(ListTodo),
  postgresql: brand(siPostgresql),
  "rest-api-integration": capability(Cable),
  "ai-assisted-development": capability(Bot),
  "workflow-automation": capability(Workflow),
  android: brand(siAndroid),
  "mobile-testing": capability(BatteryCharging),
  "server-validation": capability(ShieldCheck),
  "frontend-panels": capability(PanelsTopLeft),
};

export function getSkillIconDefinition(iconKey: string): SkillIconDefinition {
  const definition = skillIconRegistry[iconKey] ?? capability(Bot);
  return definition.color ? definition : { ...definition, color: paletteFor(iconKey) };
}

export function validateSkillIconRegistry(skillIds: readonly string[]) {
  return skillIds.filter((skillId) => !skillIconRegistry[skillId]);
}
