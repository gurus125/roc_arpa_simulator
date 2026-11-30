import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";

// The institute profile, if one is given: INSTITUTE=path/to/institute.json npm run build (docs/INSTITUTE-PROFILE.md).
// It is only checked to be JSON here; the page checks its fields and says if it refuses it.
const profilePath = process.env.INSTITUTE;
let profile = "null";
if (profilePath) {
  profile = JSON.stringify(JSON.parse(readFileSync(profilePath, "utf8")));
  console.log(`Institute profile: ${profilePath}`);
}
// The version stamp: from package.json, the date and the git commit, printed on the screen, the records and reports.
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
let commit = "";
try {
  commit = execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  if (execSync("git status --porcelain --untracked-files=no -- . :!dist", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim()) commit += "+changes";
} catch {
  commit = "";
}
const buildInfo = JSON.stringify({ version: pkg.version, date: new Date().toISOString(), commit });

/** JSON made safe inside a <script> element. */
const inScript = (s) => s.replace(/</g, "\\u003c");

const result = await build({
  entryPoints: ["src/ui/main.ts"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2020",
  write: false,
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = readFileSync("src/ui/index.template.html", "utf8")
  .replace(/(<script id="institute-profile" type="application\/json">)null(<\/script>)/, (_m, a, b) => a + inScript(profile) + b)
  .replace(/(<script id="build-info" type="application\/json">)null(<\/script>)/, (_m, a, b) => a + inScript(buildInfo) + b)
  .replace("<!--BUNDLE-->", () => `<script>${js}</script>`);
mkdirSync("dist", { recursive: true });
writeFileSync("dist/radar-simulator.html", html);
console.log(`Built dist/radar-simulator.html, version ${pkg.version}${commit ? ` (${commit})` : ""} (${Math.round(html.length / 1024)} KB)`);
