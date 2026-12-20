// Turns site.config.json and content/ into src/content.generated.ts. Wrangler runs this before
// every dev and deploy, so editing a Markdown file is all it takes.
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseDoc } from "./parse-doc.mjs";
import { EXAMPLE_NAME, validateConfig, validateProfile } from "./validate.mjs";
import { LEAKS } from "../src/leaks.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CONTENT = join(ROOT, "content");
const problems = [];

function readJson(file, label) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    problems.push(`${label}: ${existsSync(file) ? `is not valid JSON (${e.message})` : "is missing"}`);
    return null;
  }
}

const config = readJson(join(ROOT, "site.config.json"), "site.config.json") ?? {};
problems.push(...validateConfig(config));
const allowLongDashes = config.allow_long_dashes === true;

function parse(file) {
  const name = file.slice(CONTENT.length + 1).replace(/\\/g, "/");
  const { doc, problems: found } = parseDoc(readFileSync(file, "utf8"), name, { allowLongDashes });
  problems.push(...found);
  return doc;
}

// Drafts are bundled only for npm run dev, so a deployed Worker never carries them.
const withDrafts = process.env.npm_lifecycle_event === "dev";
// While a local server runs, a bad save keeps the last good build serving instead of stopping the server.
const local = ["dev", "dev:live"].includes(process.env.npm_lifecycle_event ?? "");

function folder(dir) {
  const full = join(CONTENT, dir);
  if (!existsSync(full)) return [];
  const files = readdirSync(full).sort();
  for (const f of files) if (!f.startsWith("_") && !f.endsWith(".md")) console.log(`skipped: content/${dir}/${f} (only .md files are read)`);
  return files
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => parse(join(full, f)))
    .filter(Boolean);
}

const profile = readJson(join(CONTENT, "profile.json"), "content/profile.json") ?? { basics: {}, about: [], experience: [], case_studies: [] };
problems.push(...validateProfile(profile));
if (/\[EDIT/i.test(JSON.stringify(profile))) problems.push("profile.json: still contains an [EDIT: ...] marker (profile.json is always live)");
const perspectives = folder("perspectives");
const caseNotes = folder("case-notes");
const answers = folder("answers");
const fitFile = join(CONTENT, "fit.md");
const fit = existsSync(fitFile) ? parse(fitFile) : null;
const context = folder("context");

const caseIds = new Set((profile.case_studies ?? []).map((c) => String(c.id).replace(/^cs-/, "")));
for (const n of caseNotes) {
  if (!caseIds.has(n.slug)) problems.push(`case-notes/${n.slug}.md: no case study with that id in profile.json (have: ${[...caseIds].join(", ") || "none"})`);
}
for (const c of context) if (!c.summary) problems.push(`context/${c.slug}.md: summary is missing (say when an AI should read this layer)`);
for (const p of perspectives) if (!p.summary) problems.push(`perspectives/${p.slug}.md: summary is missing`);

// Everything below ends up public. Refuse to build if any of it looks like a contact detail, a credential or a private path.
const publicText = { "profile.json": JSON.stringify(profile), "site.config.json": JSON.stringify(config) };
for (const [dir, docs] of Object.entries({ answers, perspectives, "case-notes": caseNotes, context })) {
  for (const d of docs) publicText[`${dir}/${d.slug}.md`] = [d.title, d.summary, d.source, d.body].join("\n");
}
if (fit) publicText["fit.md"] = [fit.title, fit.summary, fit.body].join("\n");
// A plain link (no query string) is not a secret, but its long slug looks like a key to the pattern below.
const withoutPlainLinks = (t) => t.replace(/https?:\/\/[^\s?#"'<>()\[\]]+(?=[\s"'<>()\[\],.;]|$)/g, "");
for (const [name, text] of Object.entries(publicText)) {
  for (const [what, pattern] of Object.entries(LEAKS)) {
    const hit = withoutPlainLinks(text).match(pattern);
    if (hit) problems.push(`${name}: contains what looks like ${what} ("${hit[0].slice(0, 30)}")`);
  }
}
if (!allowLongDashes) {
  for (const name of ["profile.json", "site.config.json"]) {
    if (/[\u2013\u2014]/.test(publicText[name])) problems.push(`${name}: contains a long dash (set allow_long_dashes in site.config.json to permit them)`);
  }
}

if (problems.length) {
  console.error("Content problems, nothing was built:\n" + problems.map((p) => `  - ${p}`).join("\n"));
  const lastGood = existsSync(join(ROOT, "src", "content.generated.ts"));
  if (local && lastGood) console.error("The local server keeps serving the last good version. Fix the file and save again.");
  process.exit(local && lastGood ? 0 : 1);
}

const keep = (d) => withDrafts || d.status === "published";
const out = { config, profile, answers: answers.filter(keep), perspectives: perspectives.filter(keep), caseNotes: caseNotes.filter(keep), fit: fit && keep(fit) ? fit : null, context: context.filter(keep), builtOn: new Date().toISOString().slice(0, 10) };
const target = join(ROOT, "src", "content.generated.ts");
const generated = `// Generated by scripts/build-content.mjs. Edit site.config.json and content/, not this file.\nimport type { Content } from "./content";\nexport const CONTENT: Content = ${JSON.stringify(out, null, 2)};\n`;
// Written only when it changes: wrangler dev watches src/, and an identical rewrite would start another build.
if (!existsSync(target) || readFileSync(target, "utf8") !== generated) writeFileSync(target, generated);

const all = [...answers.map((p) => ["answer", p]), ...perspectives.map((p) => ["perspective", p]), ...caseNotes.map((p) => ["case note", p]), ...(fit ? [["fit guide", fit]] : []), ...context.map((p) => ["context layer", p])];
for (const [kind, item] of all) console.log(`${item.status === "published" ? "LIVE " : "draft"}  ${kind}: ${item.slug}`);
console.log(`content built for ${config.name}: ${all.filter(([, i]) => i.status === "published").length} live, ${all.filter(([, i]) => i.status === "draft").length} draft (${withDrafts ? "drafts included for local preview" : "drafts left out"})`);
if (config.name === EXAMPLE_NAME) console.log("note: this is still the fictional example persona. Run npm run init to make it yours.");
