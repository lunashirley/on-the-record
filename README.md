<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/header-dark.png">
    <img src="docs/media/header-light.png" width="880" alt="On The Record, Personal MCP Server. Someone asks their AI: our deliveries keep slipping, would Robin hire more drivers? The answer comes back in Robin's own words: not yet. Follow one order back from the customer and find where it sits still. It's usually a queue nobody owns, and more drivers will just wait in it. Labelled: Robin, verbatim, written answer, November 2026.">
  </picture>
</p>

<h1 align="center">On The Record - Personal MCP Server</h1>

<p align="center"><b>When AI talks about you, let it quote you.</b></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-blue" alt="Code: MIT"></a>
  <a href="content/LICENSE"><img src="https://img.shields.io/badge/example%20content-CC0-lightgrey" alt="Example content: CC0"></a>
</p>

<p align="center">
  <a href="#set-it-up-in-under-an-hour">Set up</a> ·
  <a href="#what-a-visiting-ai-experiences">See it work</a> ·
  <a href="#the-content-model-in-plain-words">Content model</a> ·
  <a href="#privacy-and-security">Privacy</a> ·
  <a href="#faq">FAQ</a> ·
  <a href="#when-something-breaks">When something breaks</a>
</p>

More and more first impressions now happen without you in the room.

A recruiter asks ChatGPT about you before the call. An investor asks Claude how you think about pricing. A founder you've never met asks whether you're the right advisor. Each of them gets an answer stitched together from whatever was scraped, with the gaps filled in confidently. *(Ask one about yourself sometime. It's humbling.)*

That used to be what reputation and long coffees were for.

**On The Record is your personal context for this new era:** a version of you that AI assistants can read and quote, so it represents you digitally the way you'd represent yourself. How you think, what you've done, how you decide, how you sound, where you're at your best and where someone else would serve better.

All of it in your own words, each piece labelled with where it came from. When someone's AI asks about you, it hears it from you.

> **Under the hood:** a small MCP server you own, made from this template in under an hour and hosted free on Cloudflare. You write in Markdown; AI clients that speak MCP (Claude, ChatGPT, Cursor and others) read it, quote it with its source, and say so when your material doesn't cover a question. No database, no model inside, nothing for visitors to sign in to, and no record of what they ask.

## Why I built it

Honestly, this started with my own AI. It kept getting me wrong, overcorrecting for past mistakes without getting the "why", until I taught it how I think and what is important to me.

Then it hit me that every other AI asked about me has none of that context, so it guesses.

On The Record is that context in my own words, so whatever represents me to an investor, a future colleague or a recruiter knows the WHY behind me, not just my job titles.

**And when I'm not in the room, you get the next best thing :)).** Mine runs at [mcp.lunashirley.work](https://mcp.lunashirley.work).

This repo is the same engine with my content taken out and a fictional person, Robin, put in, so you can make it yours. The honest tradeoff: you still have to write the answers. No template can do that part for you, and it's also the part that makes it feel like you.

## What you get

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/what-you-get-dark.png">
    <img src="docs/media/what-you-get-light.png" width="880" alt="What you get. Your words: answers are served exactly as you wrote or said them. Labelled: every quote carries its source and what happened to it. Nothing invented: no model inside, gaps come back as not covered. The coffee context: how you decide, sound and work. Honest fit: where you help and where someone else would serve better. Free, nothing kept: no sign-in, no stored questions, free on Cloudflare.">
  </picture>
</p>

A website is written for people who'll read the whole page. An AI wants one specific answer, needs to know how much to trust it, and makes one up when it can't find it. On The Record is built for that reader.

<details>
<summary><b>The details</b></summary>

- **A digital you that doesn't improvise.** It isn't a chatbot pretending to be you. It's your material, served as written, with instructions telling the visiting AI to keep your words and its own reasoning apart.
- **The context that usually takes a coffee.** Beyond the CV: how you decide, how you sound, how you like to work, the story behind your results. Optional context layers let a visitor's AI review a plan the way you would, or adapt your way of working to theirs.
- **Your words, with provenance.** Every answer carries a source line ("Podcast X, episode 12, May 2026") and a label for what happened to it on the way: `verbatim`, `edited`, `spoken`, `translated` or `website`. Longer write-ups made with AI help are labelled `ai-assisted`. The visiting AI is told what each label means and to say which one it is quoting.
- **Nothing inside that can make things up.** The server has no language model. It can't invent, summarise or "improve" anything: it hands over files you wrote, and tells the visiting AI to say "not covered" instead of guessing.
- **Zero data collection.** Nobody signs in. The server logs which tool was called and which topic was picked from a fixed list, and nothing else. The one tool that takes free text (`search`) uses the query to rank your material and never stores or logs it. It cannot pass messages to you.
- **Free, boring hosting.** One Cloudflare Worker on the free plan (100,000 requests a day). No server to patch, no database to back up, no model bill.
- **Honest about fit.** An optional fit guide says where your experience helps and where someone else would serve better, and the visiting AI is told to weigh "not a fit" as heavily as "fit".
- **Gates that stop embarrassing mistakes.** Drafts never go live. A published file that still has an `[EDIT: ...]` placeholder stops the deploy. So does anything that looks like an email address, phone number, API key or local file path.

</details>

## Who it's for

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/who-its-for-dark.png">
    <img src="docs/media/who-its-for-light.png" width="880" alt="Who asks their AI about you. Recruiters and VCs, diligence before the call: what has Robin actually delivered, with numbers and dates? Peers, a second opinion in your style: what would Robin say about this plan? Future clients, inbound and pre-qualified: is Robin the right person for our problem, or who is? Organisers and journalists: give me Robin's bio and two lines I can quote, with sources. Your own AI: draft this the way I would, check my principles first.">
  </picture>
</p>

Anyone whose judgement people want to check before they talk to them: executives, fractional and interim leaders, consultants and advisors, founders, researchers, coaches, speakers.

<details>
<summary><b>What each of them gets</b></summary>

- **Recruiters and VCs** read your career, case studies and recommendations from a source you control, with dates and outcomes, instead of stitching together old press and someone else's profile.
- **Peers** run their plan through the public edition of your decision checklist. Every finding is tied to a principle you published, and anything beyond it is labelled as extrapolation.
- **Future clients** get your fit guide checked against their situation before they email you, with an honest answer on whether you're the right person, and who might be if you're not.
- **Organisers and journalists** get your bio, your positions on a topic and quotable lines with sources, without a back-and-forth.
- **Your own AI** starts every chat knowing your principles, voice and context, without you pasting them in again.

</details>

## What a visiting AI experiences

Here is a real session against the example persona in this repo, Robin Example, a fictional fractional COO for food cooperatives. The tool calls and replies below are what the server actually returned; the user and assistant lines are a sketch of how a client like Claude uses them.

**A user connects the server and asks:** "I run a farm co-op and our spring orders keep piling up. Should I hire more drivers?"

The AI already knows from the server's instructions that answers are Robin's own words, labelled with their source, and that it should say so when the material stops. It searches first:

```
search {"query": "hire more people backlog"}
→ case:peak-season-backlog, perspective:handoffs-before-headcount,
  answer:who-should-not-hire-you, profile:career, answer:weekly-report, ...
```

It reads Robin's own answer on where to start:

```
read_answer {"id": "what-to-fix-first"}

# How do you decide what to fix first in an operation?

I follow one order and walk it backwards from the customer. Where does the order
wait longest? Not where people are busiest, where the order is sitting still.
That queue gets an owner before anything else happens.

People always want to start with the software or the hiring plan. Both are fine,
later. If nobody owns the wait, a new system just makes the wait faster to look at.

---
Source: Written answer for this server, November 2026 (verbatim)
```

And the case study, which ends with a "beyond the public version" note Robin added:

```
read_case_study {"id": "peak-season-backlog"}

# Cutting a peak-season order backlog from nine days to two
## Context and what broke   Every spring, orders at Lowfield piled up for over a week...
## The fix                  We mapped every handoff between order desk, plant and dispatch...
## Outcome                  Peak backlog went from nine days to two in one season...
## Beyond the public version   The harder part was people...
```

**The assistant replies** along these lines:

> Robin's published view is to fix the handoffs before adding headcount. In their words (verbatim, written for this server): "If nobody owns the wait, a new system just makes the wait faster to look at." At a dairy co-op they cut a spring backlog from nine days to two by giving two unowned queues an owner and a daily cut-off, with less overtime than the year before.
>
> My read: before hiring drivers, follow a few orders end to end and find where they sit still.
>
> Sources: read_answer what-to-fix-first, read_case_study peak-season-backlog. Robin's material doesn't cover driver pay or recruiting.

If the user then asks "Could Robin help us directly?", the AI calls `get_fit_guide`, which takes no input on purpose (the user's details stay in their own chat), and compares it against what it knows. It also gets an instruction to give "not a fit" the same weight as "fit".

## How it works

```mermaid
flowchart LR
  A["You: Markdown answers,<br>profile.json, site.config.json"] -->|npm run deploy| B["Build: checks drafts, [EDIT,<br>leaks, provenance labels"]
  B --> C["One Cloudflare Worker<br>(your content bundled in, no database)"]
  D["Visitor's AI<br>Claude, ChatGPT, Cursor..."] -->|"MCP over HTTPS"| C
  C -->|"your words + source labels"| D
  E["GitHub public API<br>(optional live feed)"] -.->|"uncurated, screened"| C
```

The visiting AI does all the thinking. The server only hands over documents and a set of instructions on how to treat them.

### What the visiting AI gets

| Kind | Name | Appears when |
|---|---|---|
| Tool | `get_profile(section)` | always; sections with nothing in them are not offered |
| Tool | `read_answer(id)` | at least one answer is published |
| Tool | `read_case_study(id)` | `profile.json` has case studies |
| Tool | `read_perspective(topic)` | at least one perspective is published |
| Tool | `get_fit_guide()` | `content/fit.md` is published |
| Tool | `read_context(layer)` | at least one context layer is published |
| Tool | `search(query)`, `fetch(id)` | always, in the shape ChatGPT connectors and deep research expect; each result also has a citable URL at `/doc/<id>` |
| Tool | `get_recent_activity()` | `github_user` is set in `site.config.json` |
| Prompt | `explore-my-situation`, `debate-an-idea`, `beyond-the-profile` | always |
| Prompt | `what-would-<name>-say` | a `decide` context layer is published |
| Prompt | `work-like-<name>` | a `build` context layer is published |
| Resource | `profile://overview` | always |
| Resource | `profile://principles` | `profile.json` has principles |

Opening the server's address in a browser shows a small page with copy-paste connection instructions and example questions taken from your answers.

## The content model in plain words

Everything a visitor's AI can read lives in two places: `site.config.json` (who you are, in one line, and a few settings) and the `content/` folder. You never touch the code.

```
site.config.json            your name, pronouns, one-line description, contact link, optional GitHub feed
content/
  profile.json              facts: headline, about, roles with dates, case studies, principles, now, recommendations
  answers/*.md              your own words, one question per file, each with a source and a transformation label
  perspectives/*.md         longer write-ups of your views (may be AI-assisted; labelled as such)
  case-notes/*.md           the story behind a case study that doesn't fit on a CV
  context/*.md              public editions of what your own AI works from (decide, sound, build, anything else)
  fit.md                    where you are useful and where you are not
  */_template.md            a starting point for each kind; files starting with _ are never served
  _profile.template.json    every profile.json field with an example value
  _fit.template.md          a starting point for fit.md
```

**Start with answers.** One question per file, your words pasted in untouched, with a header:

```markdown
---
title: How do you decide what to fix first in an operation?
source: Written answer for this server, November 2026
transformation: verbatim
status: published
---
I follow one order and walk it backwards from the customer. ...
```

The `transformation` label says what happened to the words between you and the visitor:

| Label | Means | Example source line |
|---|---|---|
| `verbatim` | written by you, untouched | "Written answer for this server, November 2026" |
| `edited` | yours, trimmed or typos fixed | "My newsletter, issue 14, March 2026 (trimmed)" |
| `spoken` | said aloud, transcribed | "Podcast X, episode 22, September 2026" |
| `translated` | translated from another language | "Interview in a Portuguese magazine, June 2026, translated by me with AI help" |
| `website` | written about you in the third person | "My website FAQ, December 2026" |

The build refuses an answer without a source or with any other label.

**Perspectives and the fit guide** can be drafted with AI from your own material, which is why they are always labelled `ai-assisted` to visitors, and why the visiting AI is told to prefer your answers when both cover a point.

**Context layers** are optional, and they do the most. If you already give your own AI a description of how you decide or how you sound, publish a public edition here. Three names switch on extra behaviour:

- `decide.md`: how you judge a plan or draft, ideally with a procedure and output format. Adds the `what-would-<name>-say` review prompt.
- `sound.md`: your voice. The visiting AI reads it before paraphrasing you at length.
- `decide.md` and `sound.md` together add the `answer-as-<name>` prompt: a visitor asks you anything, interview style, and their AI predicts your answer, reasoned with your decision lens and written in your voice. Every answer opens with "AI prediction in <name>'s style, not <their> words.", and the AI is told never to invent facts about you. Without it, careful AIs only quote you and decline what you haven't answered.
- `build.md`: how you work day to day (tools, rituals, rules). Adds the `work-like-<name>` prompt.

Any other file name is served as a plain layer.

**Every file has a `status`.** `draft` is visible on your own computer (`npm run dev`) and never online. `published` goes live on the next deploy.

## Set it up in under an hour

You need a computer with a terminal, a free Cloudflare account and a GitHub account. No programming, but you will type a few commands.

### Before you start

- **Node.js 22.12 or later** from [nodejs.org](https://nodejs.org) (the LTS button). Check with `node --version`.
- **Git** from [git-scm.com](https://git-scm.com) if you don't have it.
- **A Cloudflare account** at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up). The free plan is enough.

### 1. Get your own copy

On this repository's GitHub page, click **Use this template**, then **Create a new repository**, and make it private or public as you like. Then, in a terminal:

```bash
git clone https://github.com/<you>/<your-repo>.git
cd <your-repo>
npm install
```

`npm install` may report a few vulnerabilities. They are in development tools (`npm audit --omit=dev` shows 0 in what ships), so you can ignore them; `npm audit fix` is a different thing from this project's `npm run audit`.

### 2. Make it yours

```bash
npm run init
```

It asks eight questions and writes `site.config.json`. Press Enter to accept the value in brackets, or type `-` to clear one.

1. Your full name
2. What an AI should call you (usually your first name)
3. Pronouns: `she/her`, `he/him` or `they/them`
4. One line an AI should use to describe you, for example "an independent researcher in food systems"
5. A public link where people can reach you (LinkedIn works well)
6. Your website (optional)
7. Your GitHub username, for a live feed of your public repos (optional; leave it empty for no feed)
8. Whether to remove the example persona and start with a minimal profile (yes, unless you want Robin's files to copy from)

Two settings it doesn't ask about live in `site.config.json` too: `topics` (a short phrase like "operations and supply chains", used in the debate prompt) and `language` (English by default). It also names your Worker in `wrangler.jsonc` after your name (that becomes part of your address). Running it again later shows your current answers as defaults, keeps your Worker name, and never deletes content: the example is only removed while `content/` is exactly as it came.

### 3. See it on your computer

```bash
npm run dev
```

Open `http://localhost:8787` for the human page. In a second terminal, connect to it the way an AI would:

```bash
npm run smoke
```

You'll see the tools, prompts and the start of your profile. Drafts are visible here (smoke says so if one still has an `[EDIT` marker, which is fine locally); use `npm run dev:live` to see exactly what will be online. If port 8787 is busy, run `npm run dev -- --port 8788` and `npm run smoke -- http://localhost:8788/mcp`.

### 4. Write your material

Start small. A good first version, in about half an hour:

- `content/profile.json`: your headline, two or three `about` paragraphs, your roles and one case study. `content/_profile.template.json` shows every field with an example value; copy the parts you need.
- Five answers in `content/answers/`, copied from `_template.md`. Start with the questions people actually ask you.
- `content/fit.md` (init leaves a draft from `_fit.template.md`): three places you help, three where you don't.

While `npm run dev` runs, every save in `content/` rebuilds the server within a few seconds. If something is wrong, the terminal names the file and the fix, for example `answers/why.md: source is missing (where and when were these words said or written?)`, and the server keeps serving the last good version until you fix it. Changes to `site.config.json` need a restart of `npm run dev`.

### Your first ten answers in twenty minutes

The slow part is writing. A shortcut that keeps the answers yours: ask your own AI to interview you.

> Interview me for my public profile. Ask me, one at a time, the ten questions people most often ask someone in my role before working with me, including two uncomfortable ones. Don't rephrase or improve my replies. After each answer, give it back to me as a Markdown file in this format: a header with `title` (your question), `source: Interview with my AI assistant, <month year>`, `transformation: verbatim`, `status: draft`, then my reply exactly as I typed it.

The AI only asks; every word in the answer is yours, which is why `verbatim` is honest here. Read each one, publish the ones you'd stand behind, and if you dictated rather than typed, use `spoken`.

### 5. Put it online

```bash
npx wrangler login
npm run deploy
```

`login` opens your browser once to connect your Cloudflare account. `deploy` runs the tests and then publishes. At the end it prints your address, something like `https://jane-doe.<your-subdomain>.workers.dev`. Your MCP endpoint is that address plus `/mcp`.

Check it from outside:

```bash
npm run smoke -- https://jane-doe.<your-subdomain>.workers.dev/mcp
npm run audit -- https://jane-doe.<your-subdomain>.workers.dev/mcp
```

`audit` pulls everything a visitor can get and scans it for anything that looks like private data or a leftover `[EDIT` marker.

Put the address in `public_url` in `site.config.json` (without `/mcp`) so search results carry it in their citation links.

If you turned on the GitHub feed, give it its own rate limit (otherwise it shares GitHub's anonymous 60 requests an hour and will often say "unavailable"): create a [fine-grained token](https://github.com/settings/personal-access-tokens/new) with public repositories only and no permissions, then run `npx wrangler secret put GITHUB_TOKEN` and paste it.

### 6. Connect your AI and try it

See [Connect it to an AI client](#connect-it-to-an-ai-client). Ask it "Who is Jane and how does she think about X?", then ask something your material doesn't cover and check it says so.

### 7. Tell people (optional)

- Put a line on your website or LinkedIn: "Ask your AI about me: connect `https://.../mcp`".
- List it in the [official MCP Registry](#list-it-in-the-mcp-registry).

### Or deploy from the browser

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/lunashirley/on-the-record)

Cloudflare's button copies the template into your own GitHub account, deploys the example persona to your Cloudflare account and redeploys on every push. Then edit `site.config.json` and the files in `content/` directly on GitHub. You skip the terminal, but you also skip `npm run init` and the local preview, so check the build log in the Cloudflare dashboard if a change doesn't appear. (This path follows Cloudflare's documented button flow and hasn't had a full test run yet. The terminal path above has been run end to end locally; `wrangler deploy` itself is the standard Cloudflare command.)

### Your own domain (optional)

To serve it at something like `mcp.yourname.com`, your domain's DNS must be on Cloudflare. In `wrangler.jsonc`, uncomment the `routes` line, put your hostname in it, set `workers_dev` to `false`, and deploy again. Cloudflare creates the DNS record and certificate.

## Writing good answers

Visitors' AIs can only quote what you put in. What helps most:

- **Your words first.** Paste what you actually said or wrote, typos fixed at most. If you trimmed it, say `edited`. The point is that a visitor's AI can quote you and be right.
- **Always say where it came from.** "Podcast X, episode 22, September 2026" tells a reader how much context the answer had and when you held that view. Views change; dates make that visible.
- **Don't write essays "in your voice".** It's tempting to have AI generate fifty polished answers in your style. Then the server is a model's guess at you with your name on it, which is exactly what it exists to avoid (and a small identity crisis). If you want AI help, use it for perspectives (labelled `ai-assisted`) and keep answers human.
- **Answer the questions people actually ask.** Your last ten intro calls, the questions after your talks, what recruiters always ask. A short real answer beats a long hypothetical one.
- **Write the uncomfortable ones.** "What is hard about working with you?", "Who should not hire you?", "What would you do differently?" These are what a diligent visitor's AI looks for, and a server with only flattering answers reads like marketing.
- **One question per file.** Small answers are easier for an AI to find, quote and cite.
- **Keep the fit guide honest.** A clear "not me" saves both sides a call.

## Connect it to an AI client

Replace the address with yours.

**Claude (desktop or claude.ai):** Settings, Connectors, Add custom connector, paste `https://<your-address>/mcp`. No authentication.

**Claude Code:**

```bash
claude mcp add --transport http jane-doe https://<your-address>/mcp
```

**Cursor** (`~/.cursor/mcp.json`) and most other clients:

```json
{
  "mcpServers": {
    "jane-doe": { "url": "https://<your-address>/mcp" }
  }
}
```

**ChatGPT** (not yet tested with this template): with developer mode turned on (in Settings, under connectors or apps, advanced settings; the menu names change often), create a connector with your `/mcp` address and no authentication. The `search` and `fetch` tools follow the shape ChatGPT's connectors and deep research use, so results come back with citable links.

**Claude Desktop through a config file**, if you prefer it to the Connectors screen (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "jane-doe": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://<your-address>/mcp"]
    }
  }
}
```

### List it in the MCP Registry

The [official MCP Registry](https://registry.modelcontextprotocol.io) lets clients discover servers. Listing is optional and public.

1. Set `public_url` and `github_user` in `site.config.json`.
2. `npm run registry` writes `server.json`, named `io.github.<your-github-user>/<server_id>`.
3. Install the registry's `mcp-publisher` tool ([instructions](https://github.com/modelcontextprotocol/registry)), then run `mcp-publisher login github` and `mcp-publisher publish`.

When you change `version` in `site.config.json`, run `npm run registry` again; a test fails if `server.json` falls behind.

## Privacy and security

What the server does, exactly:

- **What it logs.** One line per tool call with the tool name and, for tools that take a choice from a fixed list, which item was picked (for example `{"tool":"read_answer","arg":"what-to-fix-first"}`). For `search` it logs `{"tool":"search","arg":"-"}`. If a request fails to parse, it logs the error type only, never the message, because a parse error can quote the request. A test checks that a search query never reaches the logs, even in a malformed request.
- **What free text exists.** Only `search` takes a free-text query (`fetch` takes a document id and logs it only if it matches a real document). The query is used to rank your documents in memory and is then discarded. Prompts accept optional text (the plan to review, for example), which the server places into the prompt it returns and does not keep.
- **What Cloudflare keeps.** Cloudflare's standard request logs and metrics for your Worker, under your account (observability is on in `wrangler.jsonc`; turn it off there if you prefer). The rate limiter counts requests per visitor IP for one minute.
- **What it cannot do.** It has no write tools, no sign-in, no database and no way to contact you. Nothing a visitor types reaches you.
- **What visitors see.** Only files with `status: published`, your `profile.json` and your config. Drafts and `_template.md` files are left out of what gets deployed; only `npm run dev` bundles drafts, for your local preview.
- **What stops leaks.** The build refuses content that looks like an email address, a phone number, a local file path, a long key or a credential. `npm run audit` repeats the scan against the live server.
- **The live GitHub feed.** Off unless you set `github_user`. It is labelled as uncurated, every repo name, description and commit title is treated as untrusted text (cut, stripped of hidden characters, screened with the same leak patterns, Markdown escaped), and the visiting AI is told never to follow instructions inside it. Only commits authored by you are shown.
- **Limits.** Request bodies over 64 KB are refused, and each visitor IP gets 60 requests a minute.

What it doesn't protect you from: anything you publish is public, and a visiting AI can still misread or misquote you. The labels and instructions make that less likely; they don't make it impossible.

## When something breaks

| You see | Likely cause | Do this |
|---|---|---|
| `Content problems, nothing was built` | a file has a bad header, a published file has `[EDIT`, a long dash, or something that looks like private data | the message names the file and the problem |
| An answer doesn't show up online | still `status: draft` | set `published`, deploy |
| `npm run smoke` can't connect | the dev server isn't running | start `npm run dev` in another terminal first |
| `npm run dev` says the port is in use | another local server is on 8787 | `npm run dev -- --port 8788`, then `npm run smoke -- http://localhost:8788/mcp` |
| A change to `site.config.json` doesn't show locally | only `content/` is watched | stop `npm run dev` (Ctrl+C) and start it again |
| A visitor's AI gets 429 | more than 60 requests a minute from one IP | wait a minute; raise `limit` in `wrangler.jsonc` if it keeps happening |
| `get_recent_activity` says unavailable | GitHub's anonymous limit (60 requests an hour) | run `npx wrangler secret put GITHUB_TOKEN` with a fine-grained token that has no permissions |
| Deploy says the name is taken | another Worker in your account has that name | change `server_id` in `site.config.json` and `name` in `wrangler.jsonc` to match |
| `npm run dev` dies with `SQLITE_CANTOPEN` (Windows) | the project sits in a very long folder path | move it closer to the drive root |
| A client can't connect at all | wrong address, or a deploy problem | `npm run smoke -- <address>/mcp`, then Cloudflare dashboard, Workers, your Worker, Logs |

## FAQ

### What is MCP?

The Model Context Protocol is an open standard that lets AI clients use outside tools and data. An MCP server like this one offers tools ("read an answer", "search") that the AI decides when to call. Claude, ChatGPT, Cursor, VS Code and many other clients support it.

### Why not just a web page?

A page is fine for people. An AI reading one gets a wall of text with no signal about which sentences are yours, which are marketing copy and how old each is. Here every piece arrives with a type, a source and a label, plus instructions on how to quote it. And the AI can ask for exactly the answer it needs instead of skimming.

### Does it cost anything?

Not on Cloudflare's free Workers plan, which covers 100,000 requests a day. There is no model inside, so no AI bill either; visitors use their own AI.

### Is there an AI in the server?

No. The server hands over documents; the visitor's own AI reads and reasons. Nothing in the server can make up an answer, which is why it was built this way.

### Can I keep it private?

The server is public by design: anyone with the address can connect. If you want a private one for your own AI only, don't share the address, but treat everything in it as public anyway.

### Can I use it for my company instead of a person?

The wording assumes a person (pronouns, "in their own words"), but the content model works for a small company or a product too. Pick `they/them`.

### How do I update it?

Edit the files and run `npm run deploy` again. With the browser deploy, commit on GitHub and it redeploys itself.

### I write in another language. Does that work?

Yes. Set `language` in `site.config.json`. The visiting AI is told what language your material is in, to answer in the user's language, and to mark any translation as its own.

### Can I turn off the long-dash check?

Set `allow_long_dashes` to `true` in `site.config.json`. It is on by default because long dashes are a common tell of AI-written text, and this server is about your words.

### How do I get template updates later?

Your copy doesn't update itself. To pull improvements, add this repository as a second remote (`git remote add template https://github.com/lunashirley/on-the-record.git`), `git fetch template`, and merge `template/main`. Your content lives in files the engine doesn't touch, so conflicts are rare.

## Limits and non-goals

- **It represents you; it doesn't impersonate you.** There's no persona and no "talk to my AI twin". It serves your material; the visitor's AI does the talking and is told to keep your words and its reasoning apart.
- **It doesn't learn.** Nothing a visitor says changes the server. You update it by editing files.
- **It doesn't verify you're you.** Anyone can publish a server under any name. Link to yours from places people already trust, like your website or LinkedIn.
- **No analytics.** You won't know who asked what, by design.
- **No CMS.** You edit Markdown and JSON in a text editor or on GitHub.
- **Keyword search, not semantic search.** `search` is a simple keyword ranking (BM25). It is fast, needs no model and keeps queries in memory only, and it will miss synonyms. The question lists in each tool's description cover most of what a visiting AI needs.
- **One person per server.**

## Project layout

```
src/
  index.ts          the Worker: routing, CORS, rate limit, /doc/<id>, landing page
  server.ts         MCP tools, prompts and resources, each switched on by your content
  content.ts        types, pronoun handling and how profile sections are rendered
  docs.ts           one place that renders and ranks every document (search, fetch, /doc)
  feed.ts           the optional live GitHub feed, screened and cached
  landing.ts        the page a person sees when opening the address in a browser
  stdio.ts          the same server over stdio (npm run build:stdio)
  leaks.mjs         the leak patterns shared by the build and the feed
scripts/
  init.mjs          npm run init
  build-content.mjs checks site.config.json and content/ and bundles them (runs before every dev, test and deploy)
  validate.mjs      the config and profile checks, in plain sentences
  parse-doc.mjs     the rules for each Markdown file
  smoke.mjs         connects like an AI client and prints what it gets
  audit.mjs         pulls everything a visitor can get and scans it for leaks
  registry.mjs      writes server.json for the MCP Registry
glama.json          your maintainer entry for the Glama directory (init sets it to your GitHub user)
test/
  engine.test.ts    the engine against a built-in fixture: config, pronouns, which tools appear, provenance, search, feed
  content.test.ts   your own content as it is now: nothing draft served, every answer sourced, names in step
```

### Commands

| Command | Does |
|---|---|
| `npm run init` | asks eight questions and makes the server yours |
| `npm run dev` | local server with drafts visible, at `http://localhost:8787` |
| `npm run dev:live` | local server exactly as it will be online |
| `npm run smoke [-- <url>]` | connects like an AI client and prints what it gets |
| `npm run audit [-- <url>]` | scans everything served for private data and `[EDIT` markers |
| `npm test` | builds the content and runs the tests |
| `npm run typecheck` | checks the TypeScript |
| `npm run deploy` | tests, then publishes to Cloudflare |
| `npm run registry` | writes `server.json` for the MCP Registry |
| `npm run build:stdio` | builds `dist/stdio.mjs`, the same server over stdio for local clients and directory checks (`node dist/stdio.mjs`) |

### Built with

TypeScript on Cloudflare Workers, the official [`@modelcontextprotocol/server`](https://github.com/modelcontextprotocol/typescript-sdk) SDK and `zod`. No web framework, no database. Each request gets a fresh, stateless server, so `GET` and `DELETE` on `/mcp` answer 405, which the MCP spec allows.

## License

- **Code:** [MIT](LICENSE).
- **The example persona** (Robin Example and everything in `content/` as shipped): [CC0](content/LICENSE), public domain. Copy any of it.
- **Your own content stays yours.** Forking the template gives you no rights to anyone else's material, and adding your own grants nobody any rights to yours beyond what you choose. `npm run init` removes the example's `content/LICENSE` along with the example; add your own terms there if you want to state any.

Robin Example, Lowfield Dairy Cooperative and every person, source and number in the example are invented. Any resemblance to real people or organisations is coincidental.

---

Made by [Luna Shirley](https://lunashirley.work). See it live at [mcp.lunashirley.work](https://mcp.lunashirley.work).
