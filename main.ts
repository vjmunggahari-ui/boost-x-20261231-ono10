// BOOST-X entry: validate POSTS.json and emit it canonically.
// Flat shape only: {"posts": ["https://x.com/<handle>/status/<id>", ...]}
// Rules enforced here mirror the bounty gate: 1-4 posts, all from one
// X account, no duplicates, canonical x.com status URLs only.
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

const pattern =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const seen = new Set<string>();
const clean: string[] = [];
let account = "";
for (const post of posts) {
  if (typeof post !== "string") fail("every post must be a string URL");
  const match = pattern.exec(post.trim());
  if (!match) fail(`not an X status URL: ${post}`);
  const handle = match[3].toLowerCase();
  if (account === "") account = handle;
  if (handle !== account) fail(`posts must all come from one account: ${post}`);
  const canonical = `https://x.com/${match[3]}/status/${match[4]}`;
  if (seen.has(canonical)) fail(`duplicate post: ${canonical}`);
  seen.add(canonical);
  clean.push(canonical);
}

const output = JSON.stringify({ posts: clean }) + "\n";
const outDir = process.env.OUTPUT_DIR ?? process.env.OUTPUT ?? "/output";
let written = "";
try {
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  written = join(outDir, "POSTS.json");
  writeFileSync(written, output);
} catch {
  const fallback = join(here, "output");
  if (!existsSync(fallback)) mkdirSync(fallback, { recursive: true });
  written = join(fallback, "POSTS.json");
  writeFileSync(written, output);
}
// Read-back self-check: the bytes on disk must equal the canonical output,
// so a partial or transformed write fails loudly instead of passing silently.
const readBack = readFileSync(written, "utf8");
if (readBack !== output) fail("read-back mismatch after writing POSTS.json");
const reparsed = JSON.parse(readBack) as { posts: string[] };
if (JSON.stringify(reparsed.posts) !== JSON.stringify(clean)) {
  fail("read-back posts differ from validated posts");
}
console.log(`ok ${clean.length} post(s) from @${account}`);
