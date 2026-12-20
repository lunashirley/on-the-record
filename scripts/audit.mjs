// Pulls everything a visitor's AI can get from a running server and scans it for leaks.
// Usage: npm run audit                       (local dev server)
//        npm run audit -- https://<your-address>/mcp
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { LEAKS } from "../src/leaks.mjs";

const url = process.argv[2] ?? "http://localhost:8787/mcp";
const client = new Client({ name: "audit", version: "0" });
await client.connect(new StreamableHTTPClientTransport(new URL(url)));

const served = {};
const tools = (await client.listTools()).tools;
served["tools/list"] = JSON.stringify(tools);
served["instructions"] = client.getInstructions?.() ?? "";

for (const tool of tools) {
  if (tool.name === "search" || tool.name === "fetch") continue;
  const props = tool.inputSchema?.properties ?? {};
  const [param] = Object.keys(props);
  const values = param ? props[param].enum ?? [] : [null];
  for (const value of values) {
    const args = param ? { [param]: value } : {};
    const result = await client.callTool({ name: tool.name, arguments: args });
    served[`${tool.name}(${value ?? ""})`] = result.content.map((c) => c.text ?? "").join("\n");
  }
}
for (const p of (await client.listPrompts()).prompts) {
  served[`prompt:${p.name}`] = JSON.stringify(await client.getPrompt({ name: p.name, arguments: {} }));
}
for (const r of (await client.listResources()).resources) {
  served[`resource:${r.uri}`] = JSON.stringify(await client.readResource({ uri: r.uri }));
}
await client.close();

const checks = { ...LEAKS, "a draft marker": /\[EDIT/i };
let findings = 0;
for (const [where, text] of Object.entries(served)) {
  for (const [what, pattern] of Object.entries(checks)) {
    const hit = text.match(pattern);
    if (hit) {
      findings++;
      console.log(`LEAK? ${where}: ${what} ("${hit[0].slice(0, 40)}")`);
    }
  }
}
const chars = Object.values(served).reduce((n, t) => n + t.length, 0);
console.log(`${Object.keys(served).length} responses, ${chars} characters scanned from ${url}`);
console.log(findings ? `${findings} possible leak(s)` : "audit clean");
process.exit(findings ? 1 : 0);
