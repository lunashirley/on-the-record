// Writes server.json for the official MCP Registry from site.config.json. Optional: only needed to be listed there.
// Usage: npm run registry
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const c = JSON.parse(readFileSync(join(ROOT, "site.config.json"), "utf8"));
const missing = [!c.public_url && "public_url (your server's address, without /mcp)", !c.github_user && "github_user (the registry names your server after your GitHub account)"].filter(Boolean);
if (missing.length) {
  console.error(`Set these in site.config.json first: ${missing.join("; ")}`);
  process.exit(1);
}
const server = {
  $schema: "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  name: `io.github.${c.github_user}/${c.server_id}`,
  title: c.name,
  description: `Ask how ${c.name} thinks, works and decides, in ${{ "she/her": "her", "he/him": "his" }[c.pronouns] ?? "their"} own words.`.slice(0, 100),
  version: c.version,
  ...(c.site_url ? { websiteUrl: c.site_url } : {}),
  ...(c.icon_url ? { icons: [{ src: c.icon_url }] } : {}),
  remotes: [{ type: "streamable-http", url: `${c.public_url.replace(/\/$/, "")}/mcp` }],
};
writeFileSync(join(ROOT, "server.json"), JSON.stringify(server, null, 2) + "\n");
console.log(`server.json written for ${server.name}. Publish it with mcp-publisher (see the README).`);
