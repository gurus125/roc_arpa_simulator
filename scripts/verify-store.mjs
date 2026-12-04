// Check the classroom server's records: the audit log's chain and every record against the digest it was saved
// with (server/integrity.mjs). Run on the server's computer:
//   npm run verify                 (the data folder beside the server, or RADAR_SIM_DATA)
//   npm run verify -- path/to/data
// Prints the head of the chain: write it down in the institute's record register, so that a rewritten log can
// be caught later. Exit code 0 when everything matches, 1 when anything does not.
import { setDataDir, verifyStore } from "../server/server.mjs";

if (process.argv[2]) setDataDir(process.argv[2]);
const r = verifyStore();
const out = [];
out.push(`Checked ${r.checkedIso}`);
out.push(r.chain.ok
  ? `Audit log: chain unbroken, ${r.chain.chained} chained lines${r.chain.unchained ? ` (and ${r.chain.unchained} older lines from before the chain)` : ""}.`
  : `Audit log: CHAIN BROKEN at line ${r.chain.badLine}: ${r.chain.reason}.`);
out.push(`Head of the chain: ${r.chain.head}`);
out.push(`Records: ${r.records.checked} checked against their digests${r.records.unsealed ? `, ${r.records.unsealed} saved before digests were kept (not checked)` : ""}.`);
for (const p of r.records.problems) out.push(`  RECORD ${p.id || "(no id)"}: ${p.problem}`);
out.push(r.ok ? "Result: everything matches." : "Result: FAILED. Do not use these records as evidence until the cause is found.");
console.log(out.join("\n"));
process.exit(r.ok ? 0 : 1);
