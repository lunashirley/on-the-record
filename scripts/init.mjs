// Asks a few questions and makes the server yours: writes site.config.json, names the Worker in wrangler.jsonc,
// and (if you say so) swaps the example persona for a minimal starter profile.
import { createInterface } from "node:readline/promises";
import { readFileSync, writeFileSync, readdirSync, rmSync, existsSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { PRONOUNS, validateConfig } from "./validate.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CONFIG = join(ROOT, "site.config.json");
const config = JSON.parse(readFileSync(CONFIG, "utf8"));
const rl = createInterface({ input: process.stdin, output: process.stdout });

async function ask(question, fallback = "", check = () => "") {
  for (;;) {
    const answer = (await rl.question(`${question}${fallback ? ` [${fallback}]` : ""}: `)).trim() || fallback;
    const problem = check(answer);
    if (!problem) return answer;
    console.log(`  ${problem}`);
  }
}
const required = (v) => (v ? "" : "This one is needed.");
const https = (v) => (!v || /^https:\/\/\S+$/.test(v) ? "" : "Use a full address starting with https://");

console.log("\nMake this server yours. Press Enter to keep the value in [brackets].\n");
const name = await ask("1. Your full name", "", required);
const short_name = await ask("2. What should an AI call you", name.split(/\s+/)[0]);
const pronouns = await ask(`3. Pronouns (${PRONOUNS.join(", ")})`, "they/them", (v) => (PRONOUNS.includes(v) ? "" : `Type one of: ${PRONOUNS.join(", ")}`));
const describe_as = await ask('4. One line an AI should use to describe you, e.g. "an independent researcher in food systems"', "", required);
const contact_url = await ask("5. A public link where people can reach you (LinkedIn works well)", "", (v) => required(v) || https(v));
const site_url = await ask("6. Your website (optional)", "", https);
const github_user = await ask("7. GitHub username for a live feed of your public repos (optional, leave empty for no feed)", "", (v) => (!v || /^[A-Za-z0-9-]{1,39}$/.test(v) ? "" : "That doesn't look like a GitHub username."));
// Only offered while content/ still holds the example, so a second run can never delete your own files.
const isExample = config.name === "Robin Example";
const fresh = isExample && (await ask("8. Remove the example persona (Robin) and start with a minimal profile? (y/n)", "y")).toLowerCase().startsWith("y");
rl.close();

const server_id = name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "my-profile";
Object.assign(config, {
  name,
  short_name,
  pronouns,
  describe_as,
  contact_url,
  contact_label: /linkedin\.com/.test(contact_url) ? "LinkedIn" : "",
  site_url,
  github_user,
  server_id: /^[a-z]/.test(server_id) ? server_id : `p-${server_id}`,
  topics: isExample ? "" : config.topics,
});
const problems = validateConfig(config);
if (problems.length) {
  console.error("\nNothing was changed:\n" + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
writeFileSync(CONFIG, JSON.stringify(config, null, 2) + "\n");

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
}

console.log(`
Done. ${fresh ? "The example is gone; you have a minimal profile and one draft answer." : isExample ? "The example content is still in content/: rewrite it before you deploy." : "Your content/ was left as it is."}

Next:
  npm run dev        start your server locally (drafts visible), then open http://localhost:8787
  npm run smoke      in a second terminal: connect to it like an AI would
  Edit content/profile.json and the files in content/ (each folder has a _template.md to copy).
  npm run deploy     put it online (asks you to log in to Cloudflare the first time)
`);
