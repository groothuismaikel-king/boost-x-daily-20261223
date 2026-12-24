// Entry program for the make.fun Boost X bounty (Node 22, standard library only).
//
// The entry itself is the set of X quote posts named in POSTS.json. This
// program's only job in the grader is to hand that list over unchanged:
// it reads POSTS.json from the repository directory and writes the exact
// same bytes to POSTS.json in the output directory. It makes no network
// calls, reads no clock, and writes nothing else, so both grader runs
// produce identical output.
//
// Local check:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repoDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(join(repoDir, "POSTS.json"));
const parsed: unknown = JSON.parse(raw.toString("utf8"));

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error('POSTS.json must be an object shaped like {"posts": [...]}');
  process.exit(1);
}

const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4 || posts.some((p) => typeof p !== "string")) {
  console.error("POSTS.json must list between 1 and 4 post addresses");
  process.exit(1);
}

// Each address must be an X status URL, and no post may be listed twice:
// the house reads exactly these posts, so a malformed or repeated address
// would only waste one of the four slots.
const statusUrl = /^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const addresses = posts as string[];
if (addresses.some((p) => !statusUrl.test(p))) {
  console.error("every POSTS.json address must be an X status URL");
  process.exit(1);
}
if (new Set(addresses).size !== addresses.length) {
  console.error("POSTS.json must not list the same post twice");
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);
