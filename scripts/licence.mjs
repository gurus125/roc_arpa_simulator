// The seller's licence tool (server/licence.mjs). Run on the seller's own computer, never at an institute.
//
//   node scripts/licence.mjs keygen <folder>
//       Makes the seller's key pair: <folder>/licence-private.pem (KEEP SECRET, never in the repository, keep a
//       backup: without it no licence can be issued for this build) and <folder>/licence-public.pem. Copy the
//       public one to server/licence-public.pem and commit it: from then on every build checks licences.
//   node scripts/licence.mjs issue --key <private.pem> --institute "<name>" --stations <n> --expires YYYY-MM-DD [--id <id>] [--out <file>]
//       Writes a licence file for one institute. The institute puts it in its server's data folder as licence.json.
//       The institute name must be the "name" of its institute profile, letter for letter (case aside).
//   node scripts/licence.mjs check <licence.json> [--pub <public.pem>]
//       Says whether a licence file is genuine and what it allows.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { checkLicenceFile, makeKeys, signLicence } from "../server/licence.mjs";

const [cmd, ...rest] = process.argv.slice(2);
const opt = (name) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? rest[i + 1] : undefined;
};
const fail = (text) => {
  console.error(text);
  process.exit(1);
};
const today = () => new Date().toISOString().slice(0, 10);

if (cmd === "keygen") {
  const dir = rest[0];
  if (!dir) fail("Give a folder: node scripts/licence.mjs keygen <folder>");
  mkdirSync(dir, { recursive: true });
  const priv = join(dir, "licence-private.pem");
  if (existsSync(priv)) fail(`${priv} exists already: a new key would make every licence issued with it useless. Remove it by hand if that is really meant.`);
  const k = makeKeys();
  writeFileSync(priv, k.privatePem, { mode: 0o600 });
  writeFileSync(join(dir, "licence-public.pem"), k.publicPem);
  console.log(`Made ${priv} (secret: keep it and a backup safe) and ${join(dir, "licence-public.pem")}.`);
  console.log("Copy licence-public.pem to server/licence-public.pem and commit it to switch licensing on.");
} else if (cmd === "issue") {
  const key = opt("key");
  if (!key) fail("--key <private.pem> is needed.");
  const file = signLicence({
    id: opt("id") ?? `L-${today()}-${randomBytes(3).toString("hex").toUpperCase()}`,
    institute: opt("institute") ?? "",
    stations: Number(opt("stations")),
    issued: today(),
    expires: opt("expires") ?? "",
  }, readFileSync(key, "utf8"));
  const out = opt("out") ?? `licence-${file.licence.id}.json`;
  writeFileSync(out, `${JSON.stringify(file, null, 2)}\n`);
  console.log(`Licence ${file.licence.id} for ${file.licence.institute}: ${file.licence.stations} displays until ${file.licence.expires}. Written to ${out}.`);
} else if (cmd === "check") {
  const path = rest[0];
  if (!path) fail("Give the licence file.");
  const pub = readFileSync(opt("pub") ?? new URL("../server/licence-public.pem", import.meta.url), "utf8");
  const file = JSON.parse(readFileSync(path, "utf8"));
  const c = checkLicenceFile(file, pub);
  if (!c.ok) fail(`NOT VALID: ${c.reason}.`);
  const l = file.licence;
  console.log(`Genuine. Licence ${l.id} for ${l.institute}: ${l.stations} displays, issued ${l.issued}, until ${l.expires}${l.expires < today() ? " (EXPIRED)" : ""}.`);
} else {
  fail("Commands: keygen <folder> | issue --key <private.pem> --institute <name> --stations <n> --expires YYYY-MM-DD | check <licence.json>");
}
