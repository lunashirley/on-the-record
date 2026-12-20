// Everything the server can hand out as one document, addressed by id. Shared by the fetch tool, the /doc route and search,
// so the text a citation points to is the text a tool returns.
import { type Content, type Doc, type ProfileSection, caseSlug, profileSections, renderCaseStudy, renderProfile } from "./content";

export const renderAnswer = (d: Doc) => `# ${d.title}\n\n${d.body}\n\n---\nSource: ${d.source} (${d.transformation})`;
export const renderPerspective = (c: Content, d: Doc) =>
  `# ${d.title}\n\n${d.body}\n\n---\nWritten up from ${c.config.short_name}'s published material with AI help (ai-assisted). Unedited words are in read_answer.`;
export const renderContext = (d: Doc) => `# ${d.title}\n\n${d.body}`;
export const renderFit = (c: Content, d: Doc) => `# ${d.title}\n\n${d.body}\n\n---\nWritten up from ${c.config.short_name}'s material with AI help (ai-assisted).`;

export interface DocEntry {
  id: string;
  title: string;
  summary: string;
  metadata: Record<string, string>;
  render: () => string;
}

export function listDocs(c: Content): DocEntry[] {
  const p = c.profile;
  const source = p.source ?? "";
  const entries: DocEntry[] = [];
  for (const d of c.answers) {
    entries.push({ id: `answer:${d.slug}`, title: d.title, summary: d.summary, metadata: { type: "answer", transformation: d.transformation ?? "", source: d.source ?? "" }, render: () => renderAnswer(d) });
  }
  for (const d of c.perspectives) {
    entries.push({ id: `perspective:${d.slug}`, title: d.title, summary: d.summary, metadata: { type: "perspective", transformation: "ai-assisted" }, render: () => renderPerspective(c, d) });
  }
  for (const d of c.context) {
    entries.push({ id: `context:${d.slug}`, title: d.title, summary: d.summary, metadata: { type: "context" }, render: () => renderContext(d) });
  }
  if (c.fit) {
    const fit = c.fit;
    entries.push({ id: "fit", title: fit.title, summary: fit.summary, metadata: { type: "fit", transformation: "ai-assisted" }, render: () => renderFit(c, fit) });
  }
  for (const s of p.case_studies) {
    const slug = caseSlug(s);
    entries.push({ id: `case:${slug}`, title: s.title, summary: s.challenge, metadata: { type: "case-study", transformation: "profile", source }, render: () => renderCaseStudy(c, slug) ?? "" });
  }
  for (const [section, about] of Object.entries(profileSections(c))) {
    entries.push({
      id: `profile:${section}`,
      title: `Profile: ${section}`,
      summary: about,
      metadata: { type: "profile", transformation: "profile", source },
      render: () => renderProfile(c, section as ProfileSection),
    });
  }
  return entries;
}


export const findDoc = (c: Content, id: string) => listDocs(c).find((e) => e.id === id) ?? null;

const tokens = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);

const MAX_QUERY = 200;
const MAX_RESULTS = 10;
const K1 = 1.2;
const B = 0.75;

interface Index {
  docs: { e: DocEntry; tf: Map<string, number>; len: number }[];
  df: Map<string, number>;
  avg: number;
}

// Built once per isolate: the Worker CPU budget is too small to re-tokenize every document on each query.
const indexes = new WeakMap<Content, Index>();

function indexOf(c: Content): Index {
  const hit = indexes.get(c);
  if (hit) return hit;
  const df = new Map<string, number>();
  const docs = listDocs(c).map((e) => {
    const t = [...tokens(e.title), ...tokens(e.title), ...tokens(e.title), ...tokens(e.summary), ...tokens(e.summary), ...tokens(e.render())];
    const tf = new Map<string, number>();
    for (const w of t) tf.set(w, (tf.get(w) ?? 0) + 1);
    for (const w of tf.keys()) df.set(w, (df.get(w) ?? 0) + 1);
    return { e, tf, len: t.length };
  });
  const index = { docs, df, avg: docs.reduce((n, d) => n + d.len, 0) / (docs.length || 1) };
  indexes.set(c, index);
  return index;
}

export function prepareSearch(c: Content): void {
  indexOf(c);
}

// BM25 over title (x3), summary (x2) and body. No model, no stored state: the query is only used here.
export function search(c: Content, query: string): DocEntry[] {
  const q = [...new Set(tokens(query.slice(0, MAX_QUERY)))];
  if (!q.length) return [];
  const { docs, df, avg } = indexOf(c);
  const idf = new Map(q.map((w) => [w, Math.log(1 + (docs.length - (df.get(w) ?? 0) + 0.5) / ((df.get(w) ?? 0) + 0.5))]));
  return docs
    .map(({ e, tf, len }) => {
      let score = 0;
      for (const w of q) {
        const f = tf.get(w);
        if (f) score += (idf.get(w)! * f * (K1 + 1)) / (f + K1 * (1 - B + (B * len) / avg));
      }
      return { e, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS)
    .map((x) => x.e);
}
