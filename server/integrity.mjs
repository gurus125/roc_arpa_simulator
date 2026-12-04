// Records that can be trusted: a hash chain on the audit log and a digest of every record.
//
// Each line of data/audit.log carries the SHA-256 of the line before it ("prev") and its own ("h"), worked out
// over the line's other fields. A line changed, removed or put in afterwards breaks the chain from that point.
// Every time a record is saved, the log line gives the digest of the record as it was written; after a restore
// or an import every record is sealed again. A record whose file no longer has the digest of its last log line
// has been changed outside the simulator.
//
// What this does NOT do: someone who can write to the data folder can rewrite the whole log and work out a new
// chain. To catch that, the head of the chain (its last hash, shown by "npm run verify" and on the station) should
// be written down outside the computer at intervals, for example in the institute's record register each week:
// a log whose chain no longer passes through a written-down head has been rewritten. Training use only.
import { createHash } from "node:crypto";

export const sha256 = (text) => createHash("sha256").update(String(text)).digest("hex");
/** The start of every chain. */
export const GENESIS = "0".repeat(64);

/** The hash of a log line: over its fields other than "h", in the order they were written. */
export function lineHash(entry) {
  const { h: _h, ...rest } = entry;
  return sha256(JSON.stringify(rest));
}

/** A new log line after the line whose hash is `prev`: the entry with "prev" and "h" added. */
export function chainEntry(prev, entry) {
  const withPrev = { ...entry, prev };
  return { ...withPrev, h: lineHash(withPrev) };
}

/** The hash a new line must follow, from the log's text: the "h" of its last chained line, or GENESIS. */
export function chainHead(text) {
  const lines = String(text).split("\n").filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      const e = JSON.parse(lines[i]);
      if (typeof e.h === "string") return e.h;
    } catch {
      // An unreadable line: verifyChain reports it.
    }
  }
  return GENESIS;
}

/**
 * Check the chain of a whole log. Lines from before the chain was introduced (with no "h") are counted, and allowed
 * only before the first chained line. Returns ok, the number of chained lines, the old lines, the head, and the
 * first broken line (1-based) with the reason.
 */
export function verifyChain(text) {
  const lines = String(text).split("\n").filter(Boolean);
  let prev = GENESIS;
  let chained = 0;
  let unchained = 0;
  for (let i = 0; i < lines.length; i++) {
    let e;
    try {
      e = JSON.parse(lines[i]);
    } catch {
      return { ok: false, chained, unchained, head: prev, badLine: i + 1, reason: "the line is not readable" };
    }
    if (typeof e.h !== "string") {
      if (chained > 0) return { ok: false, chained, unchained, head: prev, badLine: i + 1, reason: "a line without a hash after the chain began" };
      unchained++;
      continue;
    }
    if (e.prev !== prev) return { ok: false, chained, unchained, head: prev, badLine: i + 1, reason: "it does not follow the line before it (a line removed, added or moved)" };
    if (lineHash(e) !== e.h) return { ok: false, chained, unchained, head: prev, badLine: i + 1, reason: "the line has been changed" };
    prev = e.h;
    chained++;
  }
  return { ok: true, chained, unchained, head: prev, badLine: null, reason: "" };
}

/** Actions of the log that give the digests of a record. */
export const SEAL_ACTIONS = new Set(["save record", "seal record"]);

/**
 * Compare the records with the digests in the log. `history` is the list of records (data/history.json), `entries`
 * the parsed log lines, `fullText(id)` the text of a record's whole file or null when it has none. Returns one
 * problem per record that does not match, and the number checked. Records saved before digests were kept (no
 * sealing line) are counted apart, not as problems.
 */
export function checkRecords(history, entries, fullText) {
  const last = new Map();
  for (const e of entries) if (SEAL_ACTIONS.has(e.action) && e.digest && typeof e.detail === "string") last.set(e.detail, e.digest);
  const problems = [];
  let checked = 0;
  let unsealed = 0;
  for (const item of Array.isArray(history) ? history : []) {
    const id = item?.light?.id;
    if (typeof id !== "string") {
      problems.push({ id: "", problem: "an entry of the record list has no id" });
      continue;
    }
    const d = last.get(id);
    if (!d) {
      unsealed++;
      continue;
    }
    checked++;
    if (sha256(JSON.stringify(item.light)) !== d.light) problems.push({ id, problem: "the record in the list differs from the one saved" });
    const text = fullText(id);
    if (d.full && text === null) problems.push({ id, problem: "the replay file saved with the record is missing" });
    else if (d.full && sha256(text) !== d.full) problems.push({ id, problem: "the replay file differs from the one saved" });
  }
  // A record that was saved and is no longer in the list must have a deletion in the log, or have been saved
  // before the last restore of a backup (which puts the list back as it was).
  const inList = new Set((Array.isArray(history) ? history : []).map((x) => x?.light?.id));
  const lastRestore = entries.findLastIndex((e) => e.action === "restore backup");
  for (const id of last.keys()) {
    if (inList.has(id)) continue;
    if (entries.findLastIndex((e) => SEAL_ACTIONS.has(e.action) && e.detail === id) < lastRestore) continue;
    const deletedAfter = entries.findLastIndex((e) => e.action === "delete record" && e.detail === id) > entries.findLastIndex((e) => SEAL_ACTIONS.has(e.action) && e.detail === id);
    if (!deletedAfter) problems.push({ id, problem: "the record was saved but is missing from the list, and its deletion is not in the log" });
  }
  return { checked, unsealed, problems };
}
