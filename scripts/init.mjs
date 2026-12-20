// Asks a few questions and makes the server yours: writes site.config.json, names the Worker in wrangler.jsonc,
// and (only while content/ is still the untouched example) swaps the example persona for a minimal starter profile.
import { createInterface } from "node:readline/promises";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, readdirSync, rmSync, existsSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { EXAMPLE_NAME, PRONOUNS, validateConfig } from "./validate.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CONFIG = join(ROOT, "site.config.json");
const config = JSON.parse(readFileSync(CONFIG, "utf8"));
const isExample = config.name === EXAMPLE_NAME;

// Piped answers (one per line) are read up front: readline drops lines that arrive before a question is asked.
const piped = process.stdin.isTTY ? null : readFileSync(0, "utf8").split(/\r?\n/);
const rl = piped ? null : createInterface({ input: process.stdin, output: process.stdout });

async function ask(question, fallback = "", check = () => "") {
  for (;;) {
    const prompt = `${question}${fallback ? ` [${fallback}]` : ""}: `;
    let raw;
    if (piped) {
      raw = piped.shift() ?? "";
      console.log(prompt + raw);
    } else raw = await rl.question(prompt);
    const answer = raw.trim() === "-" ? "" : raw.trim() || fallback;
    const problem = check(answer);
    if (!problem) return answer;
    console.log(`  ${problem}`);
    if (piped) process.exit(1);
  }
}
const required = (v) => (v ? "" : "This one is needed.");
const https = (v) => (!v || /^https:\/\/\S+$/.test(v) ? "" : "Use a full address starting with https://");
const keep = (k) => (isExample ? "" : config[k] ?? "");

// The example may only be removed if git confirms content/ is exactly as shipped, so your own edits can never be deleted.
function contentUntouched() {
  try {
    return execFileSync("git", ["status", "--porcelain", "--", "content"], { cwd: ROOT, encoding: "utf8" }).trim() === "";
  } catch {
    return false;
  }
}

console.log("\nMake this server yours. Press Enter to keep the value in [brackets], or type - to clear it.\n");
const name = await ask("1. Your full name", keep("name"), required);
const short_name = await ask("2. What should an AI call you", isExample ? name.split(/\s+/)[0] : config.short_name, required);
const pronouns = await ask(`3. Pronouns (${PRONOUNS.join(", ")})`, isExample ? "they/them" : config.pronouns, (v) => (PRONOUNS.includes(v) ? "" : `Type one of: ${PRONOUNS.join(", ")}`));
const describe_as = await ask('4. One line an AI should use to describe you, e.g. "an independent researcher in food systems"', keep("describe_as"), required);
const contact_url = await ask("5. A public link where people can reach you (LinkedIn works well)", keep("contact_url"), (v) => required(v) || https(v));
const site_url = await ask("6. Your website (optional)", keep("site_url"), https);
const github_user = await ask("7. GitHub username for a live feed of your public repos (optional, leave empty for no feed)", keep("github_user"), (v) => (!v || /^[A-Za-z0-9-]{1,39}$/.test(v) ? "" : "That doesn't look like a GitHub username."));
let fresh = false;
if (isExample) {
  if (contentUntouched()) fresh = (await ask("8. Remove the example persona (Robin) and start with a minimal profile? (y/n)", "y")).toLowerCase().startsWith("y");
  else console.log("8. Skipped: content/ has changes (or git is not available), so the example files are left alone. Delete them yourself when you're ready.");
}
rl?.close();

const slug = name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
// server_id names the Worker and its address: kept on later runs so a name change never moves your server.
const server_id = isExample ? (/^[a-z]/.test(slug) && slug.length > 1 ? slug : `profile-${slug || "me"}`.replace(/-$/, "")) : config.server_id;
Object.assign(config, {
  name,
  short_name,
  pronouns,
  describe_as,
  contact_url,
  contact_label: contact_url === config.contact_url && !isExample ? config.contact_label : /linkedin\.com/.test(contact_url) ? "LinkedIn" : "",
  site_url,
  github_user,
  server_id,
  topics: isExample ? "" : config.topics,
});
const problems = validateConfig(config);
if (problems.length) {
  console.error("\nNothing was changed:\n" + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
writeFileSync(CONFIG, JSON.stringify(config, null, 2) + "\n");

// glama.json names the listing's maintainers on Glama; the template's own must not travel into copies.
const glamaFile = join(ROOT, "glama.json");
if (existsSync(glamaFile)) {
  if (github_user) writeFileSync(glamaFile, JSON.stringify({ $schema: "https://glama.ai/mcp/schemas/server.json", maintainers: [github_user] }, null, 2) + "\n");
  else rmSync(glamaFile);
}

const wranglerFile = join(ROOT, "wrangler.jsonc");
writeFileSync(wranglerFile, readFileSync(wranglerFile, "utf8").replace(/"name": "[^"]*"/, `"name": "${config.server_id}"`));

if (fresh) {
  const content = join(ROOT, "content");
  for (const dir of ["answers", "perspectives", "case-notes", "context"]) {
    const full = join(content, dir);
    if (!existsSync(full)) continue;
    for (const f of readdirSync(full)) if (f.endsWith(".md") && !f.startsWith("_")) rmSync(join(full, f));
  }
  if (existsSync(join(content, "fit.md"))) rmSync(join(content, "fit.md"));
  const sentence = describe_as.replace(/\.$/, "");
  const profile = {
    source: site_url || contact_url,
    updated: new Date().toISOString().slice(0, 10),
    basics: { headline: sentence.charAt(0).toUpperCase() + sentence.slice(1), links: github_user ? { GitHub: `https://github.com/${github_user}` } : {} },
    about: [`${name} is ${sentence}.`],
    experience: [],
    case_studies: [],
  };
  writeFileSync(join(content, "profile.json"), JSON.stringify(profile, null, 2) + "\n");
  copyFileSync(join(content, "answers", "_template.md"), join(content, "answers", "first-answer.md"));
  copyFileSync(join(content, "_fit.template.md"), join(content, "fit.md"));
  // The shipped LICENSE covers the example only; your own material is yours by default.
  if (existsSync(join(content, "LICENSE"))) rmSync(join(content, "LICENSE"));
}

console.log(`
Done. Your server id is ${config.server_id}. ${fresh ? "The example is gone (git still has it); you have a minimal profile, one draft answer and a draft fit guide. content/_profile.template.json shows every profile field." : isExample ? "The example content is still in content/: rewrite or delete it before you deploy." : "Your content/ was left as it is."}

Next:
  npm run dev        start your server locally (drafts visible), then open http://localhost:8787
  npm run smoke      in a second terminal: connect to it like an AI would
  Edit content/profile.json and the files in content/ (each folder has a _template.md to copy).
  npm run deploy     put it online (asks you to log in to Cloudflare the first time)
`);
