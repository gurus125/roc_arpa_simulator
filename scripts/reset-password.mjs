// Give an instructor's account on the classroom server a new password, on the server's own computer:
//   node scripts/reset-password.mjs <account name> [--admin] [--data <data folder>]
// For an instructor, or the only administrator, who has forgotten the password. Prints a new password to give the
// instructor, who then changes it at the instructor station. --admin also makes the account an administrator.
// Whoever can run this can read the server's data folder anyway; the change is written in the audit log.
import { resetPassword, setDataDir } from "../server/server.mjs";

const args = process.argv.slice(2);
const at = args.indexOf("--data");
if (at >= 0) {
  setDataDir(args[at + 1]);
  args.splice(at, 2);
}
const makeAdmin = args.includes("--admin");
const name = args.filter((a) => a !== "--admin").join(" ").trim();
if (!name) {
  console.error("Give the account name: node scripts/reset-password.mjs <account name> [--admin] [--data <folder>]");
  process.exit(1);
}
try {
  const pw = resetPassword(name, { makeAdmin });
  console.log(`New password for "${name}"${makeAdmin ? " (now an administrator)" : ""}: ${pw}`);
  console.log("Give it to the instructor, who logs in with it and changes it (RECORDS, Classroom server, Change my password).");
} catch (e) {
  console.error(String(e?.message ?? e));
  process.exit(1);
}
