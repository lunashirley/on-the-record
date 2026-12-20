import { type Content, words } from "./content";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Shown when someone opens the server address in a browser instead of an AI client.
export function landingPage(endpoint: string, c: Content): string {
  const cfg = c.config;
  const w = words(cfg);
  const cursor = JSON.stringify({ mcpServers: { [cfg.server_id]: { url: endpoint } } }, null, 2);
  const asks = [
    c.context.some((d) => d.slug === "decide") && `"What would ${w.short} say about this plan?" (and paste your plan)`,
    c.fit && `"Should I ask ${w.short} for help with my situation?"`,
    ...c.answers.slice(0, 3).map((a) => `"Ask ${w.short}: ${a.title}"`),
    `"Here is my thesis. Argue with it the way ${w.short} would."`,
  ].filter((x): x is string => !!x);
  const site = cfg.site_url ? `the conversational layer of <a href="${esc(cfg.site_url)}">${esc(cfg.site_url.replace(/^https?:\/\//, ""))}</a>` : `${esc(cfg.name)}'s agent-readable profile`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(cfg.name)}, for your AI</title>
<meta name="robots" content="noindex">
<style>
  :root { --ink:#1d2433; --accent:#2f5d8a; --paper:#fff; --soft:#f3f4f6; }
  @media (prefers-color-scheme: dark) { :root { --ink:#e6e8ec; --accent:#8db4dd; --paper:#0f1115; --soft:#1a1d23; } }
  body { margin:0; background:var(--paper); color:var(--ink); font:17px/1.6 Georgia, "Times New Roman", serif; }
  main { max-width:38rem; margin:0 auto; padding:12vh 1.25rem 4rem; }
  h1 { font-size:2rem; line-height:1.2; margin:0 0 1rem; color:var(--accent); font-weight:500; }
  h2 { font:600 .8rem/1 system-ui, sans-serif; letter-spacing:.12em; text-transform:uppercase; margin:2.5rem 0 .6rem; }
  pre, code { font:14px/1.5 ui-monospace, Consolas, monospace; }
  pre { background:var(--soft); padding:1rem; border-radius:6px; overflow-x:auto; }
  a { color:var(--accent); }
  p.small { font-size:.9rem; opacity:.75; }
</style>
</head>
<body>
<main>
  <h1>This address is for your AI, not your browser</h1>
  <p>It is an MCP server: ${site}. Connect it to your AI client and ask how ${esc(w.short)} thinks, works and decides, in ${esc(w.their)} own words.</p>

  <h2>Claude (desktop or web)</h2>
  <p>Settings, Connectors, Add custom connector, then paste:</p>
  <pre>${esc(endpoint)}</pre>

  <h2>Claude Code</h2>
  <pre>claude mcp add --transport http ${esc(cfg.server_id)} ${esc(endpoint)}</pre>

  <h2>Cursor and other clients</h2>
  <pre>${esc(cursor)}</pre>

  <h2>Then try asking</h2>
  <ul>
${asks.map((a) => `    <li>${esc(a)}</li>`).join("\n")}
  </ul>

  <p class="small">You don't need an account. The server passes on material ${esc(cfg.name)} published, each piece labelled with where it came from. Nothing you type is passed on. Only the search tool takes a free-text query: it is used to rank the material and is never stored or logged.</p>
</main>
</body>
</html>`;
}
