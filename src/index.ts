import { createMcpHandler } from "@modelcontextprotocol/server";
import { CONTENT } from "./content.generated";
import { type Content, visible } from "./content";
import { buildServer } from "./server";
import { findDoc, prepareSearch } from "./docs";
import { recentActivity } from "./feed";
import { landingPage } from "./landing";

export interface Env {
  SHOW_DRAFTS?: string;
  GITHUB_TOKEN?: string;
  RATE_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

const MAX_BODY_BYTES = 64 * 1024;

// One Content object per mode, so the search index built from it survives between requests.
const views = new Map<boolean, Content>();
function view(showDrafts: boolean): Content {
  let v = views.get(showDrafts);
  if (!v) views.set(showDrafts, (v = visible(CONTENT, showDrafts)));
  return v;
}
// Startup CPU is budgeted apart from request CPU, so the first visitor's search does not pay for the index.
prepareSearch(view(false));

function withCors(response: Response, request: Request): Response {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", "*");
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", request.headers.get("Access-Control-Request-Headers") ?? "Content-Type, Accept, Mcp-Protocol-Version");
  headers.set("Access-Control-Expose-Headers", "Mcp-Protocol-Version");
  headers.set("Access-Control-Max-Age", "86400");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

const jsonError = (status: number, message: string, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify({ jsonrpc: "2.0", error: { code: -32000, message }, id: null }), {
    status,
    headers: { "Content-Type": "application/json", ...extra },
  });

async function overLimit(request: Request, env: Env): Promise<Response | null> {
  if (!env.RATE_LIMITER) return null;
  const { success } = await env.RATE_LIMITER.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" });
  return success ? null : jsonError(429, "Too many requests. Try again in a minute.", { "Retry-After": "60" });
}

async function serveDoc(request: Request, env: Env, id: string): Promise<Response> {
  const limited = await overLimit(request, env);
  if (limited) return limited;
  const doc = findDoc(view(env.SHOW_DRAFTS === "1"), id);
  if (!doc) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  return new Response(doc.render(), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=3600" },
  });
}

async function serveMcp(request: Request, env: Env): Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  const limited = await overLimit(request, env);
  if (limited) return limited;

  const content = view(env.SHOW_DRAFTS === "1");
  const { github_user, name, version } = content.config;
  const feed = github_user
    ? () =>
        recentActivity({
          user: github_user,
          name,
          version,
          fetch: (input, init) => fetch(input, init),
          cache: typeof caches === "undefined" ? undefined : caches.default,
          token: env.GITHUB_TOKEN,
        })
    : undefined;
  // Log the error type only: a parse error message can quote the request body.
  // Stateless: one fresh server per request, nothing kept between calls, so GET and DELETE answer 405.
  const handler = createMcpHandler(
    () => buildServer(content, (event) => console.log(JSON.stringify(event)), { origin: new URL(request.url).origin, feed }),
    { maxRequestBodySize: MAX_BODY_BYTES, onerror: (e) => console.error(e.name) },
  );
  return handler.fetch(request);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    if (pathname === "/mcp") return withCors(await serveMcp(request, env), request);
    // Clients probe OAuth metadata here; a 404 means "no sign-in", while a redirect to HTML can break them.
    if (pathname.includes("/.well-known/")) {
      return withCors(new Response(JSON.stringify({ error: "not_found" }), { status: 404, headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" } }), request);
    }
    if (pathname.startsWith("/doc/") && request.method === "GET") {
      let id: string;
      try {
        id = decodeURIComponent(pathname.slice("/doc/".length));
      } catch {
        id = "";
      }
      return serveDoc(request, env, id);
    }
    if (pathname === "/" && request.method === "GET") {
      return new Response(landingPage(new URL("/mcp", request.url).href, view(false)), {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      });
    }
    return Response.redirect(CONTENT.config.site_url || `${url.origin}/`, 302);
  },
};
