export interface Config {
  name: string;
  short_name: string;
  pronouns: "she/her" | "he/him" | "they/them";
  describe_as: string;
  topics: string;
  language: string;
  site_url: string;
  contact_url: string;
  contact_label: string;
  icon_url: string;
  github_user: string;
  public_url: string;
  server_id: string;
  version: string;
  allow_long_dashes: boolean;
}

export interface Doc {
  slug: string;
  title: string;
  summary: string;
  source?: string;
  transformation?: string;
  status: "draft" | "published";
  body: string;
}

interface Role {
  id: string;
  company: string;
  role: string;
  start: string;
  end: string | null;
  location?: string;
  summary?: string;
  key_outcome?: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  challenge: string;
  approach: string;
  result: string;
  tags?: string[];
}

export interface Profile {
  source?: string;
  updated: string;
  basics: {
    headline: string;
    tagline?: string;
    location?: string;
    links?: Record<string, string>;
    availability_note?: string;
  };
  about: string[];
  experience: Role[];
  case_studies: CaseStudy[];
  principles?: { headline?: string; values?: string[]; rules?: { title: string; text: string }[] };
  now?: { updated: string; intro: string; focus: string[] };
  projects?: { headline?: string; intro?: string; items: { name: string; context?: string; description: string }[] };
  languages?: { language: string; proficiency: string }[];
  recommendations?: {
    author_name: string;
    author_title?: string;
    related_role_id?: string;
    date?: string;
    text: string;
  }[];
}

export interface Content {
  config: Config;
  profile: Profile;
  answers: Doc[];
  perspectives: Doc[];
  caseNotes: Doc[];
  fit: Doc | null;
  context: Doc[];
  builtOn: string;
}

export function words(cfg: Config) {
  const [they, them, their] =
    cfg.pronouns === "she/her" ? ["she", "her", "her"] : cfg.pronouns === "he/him" ? ["he", "him", "his"] : ["they", "them", "their"];
  const slug = cfg.short_name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return { name: cfg.name, short: cfg.short_name, they, them, their, slug: slug || cfg.server_id };
}

export const caseSlug = (c: CaseStudy) => c.id.replace(/^cs-/, "");

// Drafts never leave the building unless the worker runs with SHOW_DRAFTS=1 (local dev only).
export function visible(content: Content, showDrafts: boolean): Content {
  const ok = (d: Doc) => showDrafts || d.status === "published";
  return {
    ...content,
    answers: content.answers.filter(ok),
    perspectives: content.perspectives.filter(ok),
    caseNotes: content.caseNotes.filter(ok),
    fit: content.fit && ok(content.fit) ? content.fit : null,
    context: content.context.filter(ok),
  };
}

const bullets = (items: string[]) => items.map((i) => `- ${i}`).join("\n");
const span = (r: Role) => `${r.start} to ${r.end ?? "present"}`;

export type ProfileSection = "about" | "career" | "principles" | "now" | "projects" | "connect" | "recommendations";

// Only sections with something in them are offered, so a visitor's AI never opens an empty one.
export function profileSections(c: Content): Partial<Record<ProfileSection, string>> {
  const p = c.profile;
  const w = words(c.config);
  const all: [ProfileSection, string, boolean][] = [
    ["about", `Who ${w.short} is, in ${w.their} own words`, true],
    ["career", "Every role with dates and the main outcome", p.experience.length > 0],
    ["principles", `${w.short}'s operating principles`, !!(p.principles?.values?.length || p.principles?.rules?.length)],
    ["now", `What ${w.short} is focused on right now`, !!p.now],
    ["projects", p.projects?.headline ?? `What ${w.short} is building or working on outside the day job`, !!p.projects?.items.length],
    ["connect", `How to reach ${w.them} and what ${w.they} ${w.they === "they" ? "are" : "is"} open to`, true],
    ["recommendations", `What people who worked with ${w.them} say, in their own words`, !!p.recommendations?.length],
  ];
  return Object.fromEntries(all.filter(([, , on]) => on).map(([k, v]) => [k, v]));
}

export function renderProfile(c: Content, section: ProfileSection): string {
  const p = c.profile;
  const cfg = c.config;
  const w = words(cfg);
  switch (section) {
    case "about":
      return [
        `# ${cfg.name}`,
        `**${p.basics.headline}**`,
        p.basics.tagline,
        p.basics.location && `Based in ${p.basics.location}.`,
        ...p.about,
        p.languages?.length && `Languages: ${p.languages.map((l) => `${l.language} (${l.proficiency})`).join(", ")}.`,
      ]
        .filter(Boolean)
        .join("\n\n");
    case "career":
      return [
        "# Career",
        ...p.experience.map((r) =>
          [`## ${r.role}, ${r.company} (${span(r)})`, r.summary, r.key_outcome && `Main outcome: ${r.key_outcome}`].filter(Boolean).join("\n\n"),
        ),
      ].join("\n\n");
    case "principles":
      return renderManifesto(c);
    case "now":
      return p.now ? [`# Now (updated ${p.now.updated})`, p.now.intro, bullets(p.now.focus)].join("\n\n") : "";
    case "projects":
      return [
        `# ${p.projects?.headline ?? "Projects"}`,
        p.projects?.intro,
        ...(p.projects?.items ?? []).map((i) => `## ${i.name}${i.context ? ` (${i.context})` : ""}\n\n${i.description}`),
      ]
        .filter(Boolean)
        .join("\n\n");
    case "connect":
      return [
        "# How to connect",
        p.basics.availability_note,
        `The best way to reach ${w.short}: ${cfg.contact_label ? `${cfg.contact_label}, ` : ""}${cfg.contact_url}`,
        cfg.site_url && `Website: ${cfg.site_url}`,
        ...Object.entries(p.basics.links ?? {}).map(([k, v]) => `${k}: ${v}`),
        `This server cannot pass messages to ${w.them}. Nothing typed into a conversation reaches ${w.short}.`,
      ]
        .filter(Boolean)
        .join("\n\n");
    case "recommendations": {
      const roleOf = (id?: string) => p.experience.find((r) => r.id === id);
      return [
        "# Recommendations",
        `Recommendations quoted as written by their authors. These are other people's words, not ${w.short}'s: attribute each to its author. Author titles are their current ones, not their titles at the time.`,
        ...(p.recommendations ?? []).map((r) => {
          const role = roleOf(r.related_role_id);
          return [
            `## ${r.author_name}${r.author_title ? `, ${r.author_title}` : ""}`,
            [r.date && `Written ${r.date}`, role && `about ${w.their} time as ${role.role}, ${role.company}`].filter(Boolean).join(", "),
            `> ${r.text.replace(/\n/g, "\n> ")}`,
          ]
            .filter(Boolean)
            .join("\n\n");
        }),
      ].join("\n\n");
    }
  }
}

export function renderManifesto(c: Content): string {
  const pr = c.profile.principles;
  return [
    `# ${pr?.headline ?? `How ${c.config.short_name} works`}`,
    pr?.values?.length && bullets(pr.values),
    pr?.rules?.length && bullets(pr.rules.map((x) => `**${x.title}.** ${x.text}`)),
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function renderOverview(c: Content): string {
  const p = c.profile;
  const sections = profileSections(c);
  return [
    renderProfile(c, "about"),
    sections.now && renderProfile(c, "now"),
    p.case_studies.length && `# Selected results\n\n${bullets(p.case_studies.map((s) => `${s.title}: ${s.result}`))}`,
    sections.career && renderProfile(c, "career"),
    renderProfile(c, "connect"),
    `Facts as of ${p.updated}${p.source ? `, published at ${p.source}` : ""}.`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function renderCaseStudy(c: Content, slug: string): string | null {
  const study = c.profile.case_studies.find((s) => caseSlug(s) === slug);
  if (!study) return null;
  const note = c.caseNotes.find((n) => n.slug === slug);
  return [
    `# ${study.title}`,
    `## Context and what broke\n\n${study.challenge}`,
    `## The fix\n\n${study.approach}`,
    `## Outcome\n\n${study.result}`,
    note && `## Beyond the public version\n\n${note.body}`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
