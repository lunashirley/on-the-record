// Connects to a running server the way an AI client does and prints what a visitor would get.
// Usage: npm run smoke                       (local dev server)
//        npm run smoke -- https://<your-address>/mcp
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

const url = process.argv[2] ?? "http://localhost:8787/mcp";
const client = new Client({ name: "smoke", version: "0" });
try {
  await client.connect(new StreamableHTTPClientTransport(new URL(url)));
} catch (e) {
  console.error(`Could not connect to ${url}: ${e.message}\nIs the server running? Start it with npm run dev in another terminal.`);
  process.exit(1);
}

const tools = (await client.listTools()).tools;
const prompts = (await client.listPrompts()).prompts;
const resources = (await client.listResources()).resources;
const info = client.getServerVersion();
console.log(`connected to ${url}: ${info?.title ?? info?.name} ${info?.version}`);
console.log(`tools:     ${tools.map((t) => t.name).join(", ")}`);
console.log(`prompts:   ${prompts.map((p) => p.name).join(", ")}`);
console.log(`resources: ${resources.map((r) => r.uri).join(", ")}`);

const about = await client.callTool({ name: "get_profile", arguments: { section: "about" } });
console.log(`\nget_profile(about):\n${about.content[0].text.slice(0, 400)}...`);

const found = JSON.parse((await client.callTool({ name: "search", arguments: { query: "decide first" } })).content[0].text).results;
console.log(`\nsearch("decide first"): ${found.map((r) => r.id).join(", ") || "no results"}`);

const served = JSON.stringify([tools, prompts, about]);
if (/\[EDIT/i.test(served)) {
  if (/^http:\/\/(localhost|127\.0\.0\.1)/.test(url)) {
    console.log("\nnote: a draft with an [EDIT marker is visible. That's expected with npm run dev, which shows drafts; it never goes online.");
  } else {
    console.error("\nFAIL: an [EDIT marker is being served");
    process.exit(1);
  }
}
console.log("\nsmoke OK");
await client.close();
