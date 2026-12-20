import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { createMcpHandler } from "@modelcontextprotocol/server";
import type { Config, Content, Doc } from "../src/content";
import { buildServer } from "../src/server";

export const config = (over: Partial<Config> = {}): Config => ({
  name: "Kim Fixture",
  short_name: "Kim",
  pronouns: "she/her",
  describe_as: "a test persona",
  topics: "testing",
  language: "English",
  site_url: "https://kim.test",
  contact_url: "https://kim.test/contact",
  contact_label: "Contact page",
  icon_url: "",
  github_user: "",
  public_url: "https://mcp.kim.test",
  server_id: "kim-fixture",
  version: "2.3.4",
  allow_long_dashes: false,
  ...over,
});

const doc = (slug: string, over: Partial<Doc> = {}): Doc => ({ slug, title: `Title ${slug}`, summary: `Summary ${slug}`, status: "published", body: `Body of ${slug}.`, ...over });

export const content = (over: Partial<Content> = {}, cfg: Partial<Config> = {}): Content => ({
  config: config(cfg),
  profile: {
    updated: "2026-01-01",
    basics: { headline: "Test headline", location: "Testville" },
    about: ["Kim writes tests."],
    experience: [{ id: "acme", company: "Acme Test", role: "Lead", start: "2020-01", end: null }],
    case_studies: [{ id: "cs-big-win", title: "The big win", challenge: "Things were slow.", approach: "We fixed it.", result: "Twice as fast." }],
    principles: { values: ["Test first."] },
  },
  answers: [
    doc("zebra-question", { source: "A zebra podcast, 2026", transformation: "spoken", body: "Zebras cross roads carefully." }),
    doc("secret-draft", { source: "Nowhere", transformation: "verbatim", status: "draft", body: "DRAFTBODY should never be served." }),
  ],
  perspectives: [doc("long-view")],
  caseNotes: [doc("big-win", { body: "The untold part." })],
  fit: doc("fit"),
  context: [doc("decide"), doc("sound")],
  builtOn: "2026-02-02",
  ...over,
});

export async function connect(c: Content, opts: { log?: (e: Record<string, string>) => void; feed?: () => Promise<string> } = {}) {
  const handler = createMcpHandler(() => buildServer(c, opts.log, { feed: opts.feed }));
  const client = new Client({ name: "test", version: "0" });
  const via = (input: RequestInfo | URL, init?: RequestInit) => handler.fetch(new Request(input as string, init));
  await client.connect(new StreamableHTTPClientTransport(new URL("https://mcp.test/mcp"), { fetch: via as typeof fetch }));
  return client;
}

export const textOf = (result: { content?: unknown }) => (result.content as { text: string }[])[0].text;
