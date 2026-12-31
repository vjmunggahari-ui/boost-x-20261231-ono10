// BOOST-X entry: validate POSTS.json and emit it canonically.
// Flat shape only: {"posts": ["https://x.com/<handle>/status/<id>", ...]}
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data: unknown = JSON.parse(raw);

function fail(message: string): never {
  console.error(`POSTS.json invalid: ${message}`);
  process.exit(1);
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  fail("top level must be an object");
}
const keys = Object.keys(data as Record<string, unknown>);
if (keys.length !== 1 || keys[0] !== "posts") {
  fail('only key allowed is "posts"');
}
const posts = (data as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail("posts must be an array of 1 to 4 URLs");
}

const pattern = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const seen = new Set<string>();
const clean: string[] = [];
for (const post of posts) {
  if (typeof post !== "string") fail("every post must be a string URL");
  const match = pattern.exec(post.trim());
  if (!match) fail(`not an X status URL: ${post}`);
  const canonical = `https://x.com/${match[3]}/status/${match[4]}`;
  if (seen.has(canonical)) fail(`duplicate post: ${canonical}`);
  seen.add(canonical);
  clean.push(canonical);
}

const output = JSON.stringify({ posts: clean }) + "\n";
const outDir = process.env.OUTPUT_DIR ?? process.env.OUTPUT ?? "/output";
try {
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "POSTS.json"), output);
} catch {
  const fallback = join(here, "output");
  if (!existsSync(fallback)) mkdirSync(fallback, { recursive: true });
  writeFileSync(join(fallback, "POSTS.json"), output);
}
console.log(`ok ${clean.length} post(s)`);
