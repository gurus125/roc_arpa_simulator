// Makes the release that is given to an institute: npm run package (after npm run build).
//   release/radar-sim-<version>/      the folder, as it will be on the institute's server PC
//   release/radar-sim-<version>.zip   the same, in one file
// It holds the built page, the classroom server, the install scripts, the manuals for the institute, the change
// log and SHA256SUMS.txt (a checksum of every file, so that the institute can tell the files arrived whole).
// It never holds a data folder, a private key, the source or the tests.
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { zip } from "./zip.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const name = `radar-sim-${pkg.version}`;
const outDir = join(root, "release", name);

const page = join(root, "dist", "radar-simulator.html");
if (!existsSync(page)) throw new Error("dist/radar-simulator.html is missing: run npm run build first.");
if (!readFileSync(page, "utf8").includes(`"version":"${pkg.version}"`)) throw new Error(`dist/radar-simulator.html was not built from version ${pkg.version}: run npm run build first.`);

/** What goes in: [from, to] relative to the repository and to the release folder. */
const files = [
  ["dist/radar-simulator.html", "dist/radar-simulator.html"],
  ["server/server.mjs", "server/server.mjs"],
  ["server/integrity.mjs", "server/integrity.mjs"],
  ["server/licence.mjs", "server/licence.mjs"],
  ["scripts/verify-store.mjs", "scripts/verify-store.mjs"],
  ["scripts/reset-password.mjs", "scripts/reset-password.mjs"],
  ["install/windows/install-server.ps1", "install/windows/install-server.ps1"],
  ["install/windows/uninstall-server.ps1", "install/windows/uninstall-server.ps1"],
  ["install/windows/install-display.ps1", "install/windows/install-display.ps1"],
  ["docs/INSTALL.md", "docs/INSTALL.md"],
  ["docs/INSTRUCTOR-MANUAL.md", "docs/INSTRUCTOR-MANUAL.md"],
  ["docs/USER-MANUAL.md", "docs/USER-MANUAL.md"],
  ["docs/INSTITUTE-PROFILE.md", "docs/INSTITUTE-PROFILE.md"],
  ["docs/LICENSING.md", "docs/LICENSING.md"],
  ["docs/institute.example.json", "docs/institute.example.json"],
  ["CHANGELOG.md", "CHANGELOG.md"],
];
// The seller's public key, when licensing is on. Never a private key.
if (existsSync(join(root, "server/licence-public.pem"))) files.push(["server/licence-public.pem", "server/licence-public.pem"]);
if (files.some(([f]) => /private/i.test(f))) throw new Error("A private key must never be packaged.");

rmSync(outDir, { recursive: true, force: true });
for (const [from, to] of files) {
  mkdirSync(dirname(join(outDir, to)), { recursive: true });
  copyFileSync(join(root, from), join(outDir, to));
}
// Without its own package.json, Node would look up the folders for one; this one says the .mjs files are modules
// and gives the commands an institute may use.
writeFileSync(join(outDir, "package.json"), `${JSON.stringify({ name: "radar-arpa-simulator", version: pkg.version, private: true, type: "module", description: pkg.description, scripts: { serve: "node server/server.mjs", verify: "node scripts/verify-store.mjs", "reset-password": "node scripts/reset-password.mjs" } }, null, 2)}\n`);
writeFileSync(join(outDir, "READ-ME-FIRST.txt"), [
  `ROC / ARPA radar training simulator, version ${pkg.version}`,
  "Training and study use only. Not type approved. Not for navigation.",
  "",
  "Installing: docs/INSTALL.md. In short, on the server PC, in PowerShell as Administrator:",
  "    powershell -ExecutionPolicy Bypass -File install\\windows\\install-server.ps1",
  "and on each display:",
  "    powershell -ExecutionPolicy Bypass -File install\\windows\\install-display.ps1 -Server http://<server address>:8080",
  "",
  "To check that every file arrived whole, compare them with SHA256SUMS.txt",
  "(PowerShell: Get-FileHash <file> -Algorithm SHA256).",
  "",
].join("\r\n"));

const walk = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
const rel = (f) => relative(outDir, f).split(sep).join("/");
const all = walk(outDir).sort();
writeFileSync(join(outDir, "SHA256SUMS.txt"), all.map((f) => `${createHash("sha256").update(readFileSync(f)).digest("hex")}  ${rel(f)}`).join("\n") + "\n");

const zipFile = join(root, "release", `${name}.zip`);
writeFileSync(zipFile, zip(walk(outDir).sort().map((f) => ({ path: `${name}/${rel(f)}`, data: readFileSync(f) }))));
console.log(`Release ${pkg.version}: ${relative(root, outDir)} (${all.length + 1} files) and ${relative(root, zipFile)} (${Math.round(statSync(zipFile).size / 1024)} KB).`);
