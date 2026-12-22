// Runs after every `astro build` (so in CI and before a deploy): the built CSS must keep the layout on older browsers.
// The source is fine; it is the minifier that swaps in newer syntax, which older browsers drop without a word. In Dec
// 2026 that gave a Galaxy S8+ the desktop grid, with the homepage headline one letter wide. See astro.config.mjs.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] ?? "dist";
const TOO_NEW = [
  [/@media[^{]*\([^)]*[<>][^)]*\)/g, "range media query (needs Chrome 104, Safari 16.4)"],
  [/[{;]\s*(?:margin|padding)-(?:inline|block)\s*:/g, "logical shorthand (needs Chrome 87, Safari 14.1)"],
  [/[{;]\s*inset\s*:/g, "inset shorthand (needs Chrome 87, Safari 14.1)"],
];

let phoneRules = 0;
const problems = [];
for (const file of readdirSync(dir, { recursive: true }).filter((f) => /\.(css|html)$/.test(f))) {
  const text = readFileSync(join(dir, file), "utf8");
  const css = file.endsWith(".css") ? text : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  phoneRules += (css.match(/@media[^{]*max-width/g) ?? []).length;
  for (const [re, why] of TOO_NEW) for (const m of css.matchAll(re)) problems.push(`${file}: ${m[0]} · ${why}`);
}
// Finding no phone rules at all means this looked in the wrong place, not that all is well.
if (!phoneRules) problems.push(`no max-width media query found in ${dir}`);
if (problems.length) {
  console.error(`CSS that older browsers ignore:\n${problems.join("\n")}`);
  process.exit(1);
}
console.log(`CSS check passed: ${phoneRules} phone rules readable by older browsers`);
