// Runs against whatever is in site.config.json and content/ right now: the example persona in the template, your own material after init.
import { readFileSync } from "node:fs";
import { join } from "node:path";
const file = (name: string) => readFileSync(join(process.cwd(), name), "utf8");
import { describe, expect, it, vi } from "vitest";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import worker, { type Env } from "../src/index";
import { CONTENT } from "../src/content.generated";
import { caseSlug, profileSections, visible } from "../src/content";
import { textOf } from "./fixture";

const URL_ = "https://mcp.test/mcp";
const live = visible(CONTENT, false);

async function connect(env: Env = {}) {
  const client = new Client({ name: "test", version: "0" });
  const via = (input: RequestInfo | URL, init?: RequestInit) => worker.fetch(new Request(input as string, init), env);
  await client.connect(new StreamableHTTPClientTransport(new URL(URL_), { fetch: via as typeof fetch }));
  return client;
}

describe("your content, as a visitor's AI sees it", () => {
  it("serves your name and every published answer with its source", async () => {
    const client = await connect();
    expect(client.getServerVersion()?.name).toBe(CONTENT.config.server_id);
    expect(textOf(await client.callTool({ name: "get_profile", arguments: { section: "about" } }))).toContain(CONTENT.config.name);
    for (const a of live.answers) {
      const text = textOf(await client.callTool({ name: "read_answer", arguments: { id: a.slug } }));
      expect(text).toContain(a.body);
      expect(text).toContain(`Source: ${a.source} (${a.transformation})`);
    }
  });

  it("never serves a draft or an [EDIT marker, anywhere", async () => {
    const client = await connect();
    const served: string[] = [JSON.stringify((await client.listTools()).tools), client.getInstructions() ?? ""];
    for (const section of Object.keys(profileSections(live))) served.push(textOf(await client.callTool({ name: "get_profile", arguments: { section } })));
    for (const c of live.profile.case_studies) served.push(textOf(await client.callTool({ name: "read_case_study", arguments: { id: caseSlug(c) } })));
    for (const c of live.context) served.push(textOf(await client.callTool({ name: "read_context", arguments: { layer: c.slug } })));
    for (const p of live.perspectives) served.push(textOf(await client.callTool({ name: "read_perspective", arguments: { topic: p.slug } })));
    if (live.fit) served.push(textOf(await client.callTool({ name: "get_fit_guide", arguments: {} })));
    for (const r of (await client.listResources()).resources) served.push(JSON.stringify(await client.readResource({ uri: r.uri })));
    for (const p of (await client.listPrompts()).prompts) served.push(JSON.stringify(await client.getPrompt({ name: p.name, arguments: {} })));
    const all = served.join("\n");
    expect(all).not.toMatch(/\[EDIT/i);
    const drafts = [...CONTENT.answers, ...CONTENT.perspectives, ...CONTENT.caseNotes, ...CONTENT.context, ...(CONTENT.fit ? [CONTENT.fit] : [])].filter((d) => d.status === "draft");
    for (const d of drafts) expect(all).not.toContain(d.body.slice(0, 80));
  });

  it("keeps the Worker name in wrangler.jsonc equal to server_id", () => {
    const wrangler = file("wrangler.jsonc");
    expect(wrangler).toContain(`"name": "${CONTENT.config.server_id}"`);
  });

  it("keeps server.json, if you made one, in step with the config", () => {
    let json: { title?: string; version?: string } | null = null;
    try {
      json = JSON.parse(file("server.json"));
    } catch {}
    if (!json) return;
    expect(json.title).toBe(CONTENT.config.name);
    expect(json.version, "run npm run registry after changing version").toBe(CONTENT.config.version);
  });
});

describe("http edge", () => {
  it("answers 429 when the rate limiter says no", async () => {
    const env: Env = { RATE_LIMITER: { limit: async () => ({ success: false }) } };
    const res = await worker.fetch(new Request(URL_, { method: "POST", body: "{}" }), env);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("60");
  });

  it("answers OAuth discovery with 404, not a redirect, so clients see a server without sign-in", async () => {
    const origin = new URL(URL_).origin;
    for (const path of ["/.well-known/oauth-protected-resource", "/.well-known/oauth-protected-resource/mcp", "/.well-known/oauth-authorization-server"]) {
      const res = await worker.fetch(new Request(origin + path), {});
      expect(res.status, path).toBe(404);
      expect(res.headers.get("Content-Type"), path).toBe("application/json");
    }
  });

  it("accepts the endpoint with a trailing slash", async () => {
    const res = await worker.fetch(new Request(URL_ + "/", { method: "OPTIONS" }), {});
    expect(res.status).toBe(204);
  });

  it("answers CORS preflight and refuses GET on /mcp", async () => {
    const pre = await worker.fetch(new Request(URL_, { method: "OPTIONS", headers: { "Access-Control-Request-Headers": "content-type" } }), {});
    expect(pre.status).toBe(204);
    expect(pre.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect((await worker.fetch(new Request(URL_, { method: "GET", headers: { Accept: "text/event-stream" } }), {})).status).toBe(405);
  });

  it("refuses oversized bodies", async () => {
    const res = await worker.fetch(new Request(URL_, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" }, body: "x".repeat(70_000) }), {});
    expect(res.status).toBe(413);
  });

  it("shows a human page at / and redirects anything else", async () => {
    const res = await worker.fetch(new Request("https://mcp.test/"), {});
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("https://mcp.test/mcp");
    expect(html).toContain(CONTENT.config.name.replace(/&/g, "&amp;"));
    const other = await worker.fetch(new Request("https://mcp.test/nope"), {});
    expect(other.status).toBe(302);
    expect(other.headers.get("Location")).toBe(CONTENT.config.site_url || "https://mcp.test/");
  });

  it("serves /doc/<id> as plain text and 404s drafts and unknown ids", async () => {
    const ok = await worker.fetch(new Request("https://mcp.test/doc/profile:about"), {});
    expect(ok.status).toBe(200);
    expect(ok.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect((await worker.fetch(new Request("https://mcp.test/doc/answer:nope"), {})).status).toBe(404);
    expect((await worker.fetch(new Request("https://mcp.test/doc/%E0%A4%A"), {})).status).toBe(404);
    const draft = CONTENT.answers.find((d) => d.status === "draft");
    if (draft) expect((await worker.fetch(new Request(`https://mcp.test/doc/answer:${draft.slug}`), {})).status).toBe(404);
  });

  it("never prints a search query, even a malformed one", async () => {
    const seen: string[] = [];
    const spies = (["log", "error", "warn", "info"] as const).map((m) => vi.spyOn(console, m).mockImplementation((...a: unknown[]) => void seen.push(a.join(" "))));
    const headers = { "Content-Type": "application/json", Accept: "application/json, text/event-stream" };
    const body = '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search","arguments":{"query":"SECRETQUERYZEBRA"';
    await worker.fetch(new Request(URL_, { method: "POST", headers, body }), {});
    await worker.fetch(new Request(URL_, { method: "POST", headers, body: body + ',"x":}}}' }), {});
    spies.forEach((s) => s.mockRestore());
    expect(seen.join("\n")).not.toMatch(/SECRETQUERYZEBRA/);
  });
});
