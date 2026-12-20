// The same server over stdio, for local clients and directory checks. stdout carries the protocol, so logs go to stderr.
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { CONTENT } from "./content.generated";
import { visible } from "./content";
import { buildServer } from "./server";
import { recentActivity } from "./feed";

const content = visible(CONTENT, false);
const { github_user, name, version } = content.config;
const feed = github_user ? () => recentActivity({ user: github_user, name, version, fetch, token: process.env.GITHUB_TOKEN }) : undefined;

await buildServer(content, (event) => console.error(JSON.stringify(event)), { feed }).connect(new StdioServerTransport());
