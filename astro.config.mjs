// Pure static build. The Worker in worker/ serves dist/ and adds the only dynamic parts.
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://vikrantsingh.fyi",
  output: "static",
  build: { format: "directory" },
  // Vite's default target rewrites `@media (max-width: …)` as `(width<=…)`, which browsers before Chrome 104 and Safari
  // 16.4 ignore: a Galaxy S8+ got the desktop grid, with the headline one letter wide (Dec 2026). Checked after each build
  // by scripts/check-css.mjs.
  vite: { build: { cssTarget: ["chrome80", "safari13.1", "firefox78"] } },
});
