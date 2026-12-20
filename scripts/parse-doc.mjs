// Parses one content file. Kept apart from build-content.mjs so the rules can be tested without building.
import { basename } from "node:path";

export const TRANSFORMATIONS = ["verbatim", "edited", "spoken", "translated", "website"];

// `name` is the path inside content/, e.g. "answers/why-cooperatives.md".
export function parseDoc(raw, name, { allowLongDashes = false } = {}) {
  const problems = [];
  const m = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { doc: null, problems: [`${name}: missing the --- header block at the top`] };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const body = m[2].trim();
  if (!["draft", "published"].includes(meta.status)) problems.push(`${name}: status must be draft or published`);
  if (!meta.title) problems.push(`${name}: title is missing`);
  if (name.startsWith("answers/")) {
    if (!TRANSFORMATIONS.includes(meta.transformation)) problems.push(`${name}: transformation must be one of ${TRANSFORMATIONS.join(", ")}`);
    if (!meta.source) problems.push(`${name}: source is missing (where and when were these words said or written?)`);
  }
  if (meta.status === "published" && /\[EDIT/i.test(body + meta.title + (meta.summary ?? "") + (meta.source ?? ""))) {
    problems.push(`${name}: published but still contains an [EDIT: ...] marker`);
  }
  if (!allowLongDashes && /[\u2013\u2014]/.test(raw)) problems.push(`${name}: contains a long dash (set allow_long_dashes in site.config.json to permit them)`);
  const slug = basename(name, ".md");
  if (!/^[a-z0-9-]+$/.test(slug)) problems.push(`${name}: file name must be lowercase-with-hyphens`);
  const doc = { slug, title: meta.title ?? "", summary: meta.summary ?? "", source: meta.source ?? "", status: meta.status, body };
  if (name.startsWith("answers/")) doc.transformation = meta.transformation ?? "";
  return { doc, problems };
}
