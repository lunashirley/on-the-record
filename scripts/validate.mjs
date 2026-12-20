// Checks site.config.json and content/profile.json. Each problem is one plain sentence naming the field to fix.
export const PRONOUNS = ["she/her", "he/him", "they/them"];
export const EXAMPLE_NAME = "Robin Example";

const url = (v) => typeof v === "string" && /^https:\/\/[^\s]+$/.test(v);

export function validateConfig(c) {
  const p = [];
  const need = (k, what) => {
    if (typeof c[k] !== "string" || !c[k].trim()) p.push(`site.config.json: ${k} is missing (${what})`);
  };
  need("name", "your full name");
  need("short_name", "what an AI should call you, usually your first name");
  need("describe_as", 'one line an AI should use to describe you, e.g. "an independent researcher in food systems"');
  need("contact_url", "a public link where people can reach you, e.g. your LinkedIn");
  need("server_id", "a short lowercase id, e.g. robin-example");
  need("version", "e.g. 1.0.0");
  need("language", "the language your material is written in, e.g. English");
  if (!PRONOUNS.includes(c.pronouns)) p.push(`site.config.json: pronouns must be one of ${PRONOUNS.join(", ")}`);
  if (c.server_id && !/^[a-z][a-z0-9-]{1,62}$/.test(c.server_id)) p.push("site.config.json: server_id must be lowercase letters, digits and hyphens, starting with a letter");
  if (c.contact_url && !url(c.contact_url)) p.push("site.config.json: contact_url must start with https://");
  for (const k of ["site_url", "icon_url", "public_url"]) if (c[k] && !url(c[k])) p.push(`site.config.json: ${k} must start with https:// or be empty`);
  if (c.public_url && /\/mcp\/?$/.test(c.public_url)) p.push("site.config.json: public_url is the address without /mcp at the end");
  if (c.github_user && !/^[A-Za-z0-9-]{1,39}$/.test(c.github_user)) p.push("site.config.json: github_user must be a GitHub username or empty");
  if (c.version && !/^\d+\.\d+\.\d+$/.test(c.version)) p.push("site.config.json: version must look like 1.0.0");
  if (typeof c.allow_long_dashes !== "boolean") p.push("site.config.json: allow_long_dashes must be true or false");
  return p;
}

export function validateProfile(pr) {
  const p = [];
  const at = "profile.json";
  if (!pr || typeof pr !== "object") return [`${at}: not a JSON object`];
  if (!pr.basics?.headline) p.push(`${at}: basics.headline is missing (one line under your name)`);
  if (!pr.updated) p.push(`${at}: updated is missing (the date you last checked these facts, e.g. 2026-12-01)`);
  if (!Array.isArray(pr.about) || !pr.about.length) p.push(`${at}: about needs at least one paragraph`);
  if (!Array.isArray(pr.experience)) p.push(`${at}: experience must be a list (it can be empty)`);
  if (!Array.isArray(pr.case_studies)) p.push(`${at}: case_studies must be a list (it can be empty)`);
  if ("name" in (pr.basics ?? {})) p.push(`${at}: basics.name is not used; your name lives in site.config.json`);
  const roles = new Map();
  for (const r of pr.experience ?? []) {
    if (!r.id || !r.role || !r.company || !r.start) p.push(`${at}: every experience entry needs id, role, company and start`);
    if (roles.has(r.id)) p.push(`${at}: experience id "${r.id}" is used twice`);
    roles.set(r.id, r.start);
  }
  const cases = new Set();
  for (const c of pr.case_studies ?? []) {
    if (!c.id || !c.title || !c.challenge || !c.approach || !c.result) p.push(`${at}: every case study needs id, title, challenge, approach and result`);
    const slug = String(c.id ?? "").replace(/^cs-/, "");
    if (c.id && !/^[a-z0-9-]+$/.test(c.id)) p.push(`${at}: case study id "${c.id}" must be lowercase-with-hyphens`);
    if (c.id && !slug) p.push(`${at}: case study id "${c.id}" needs a name after cs-`);
    if (cases.has(slug)) p.push(`${at}: case study id "${c.id}" is used twice (a leading cs- is ignored)`);
    cases.add(slug);
  }
  for (const r of pr.recommendations ?? []) {
    if (!r.author_name || !r.text) p.push(`${at}: every recommendation needs author_name and text`);
    if (r.related_role_id && !roles.has(r.related_role_id)) p.push(`${at}: recommendation by ${r.author_name} names role "${r.related_role_id}", which is not in experience`);
    else if (r.related_role_id && r.date && r.date < roles.get(r.related_role_id)) p.push(`${at}: recommendation by ${r.author_name} is dated before that role began`);
  }
  return p;
}
