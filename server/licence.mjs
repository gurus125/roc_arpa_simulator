// Licences for the classroom server. The seller signs a small licence file with a private key that never leaves the
// seller (scripts/licence.mjs); the server checks it offline with the public key shipped in server/licence-public.pem.
// Ed25519 signatures, from Node's own crypto: no dependency, no network.
//
// What a licence says: who it is for, how many displays may work at once, and until when. What the server does
// with it: it tells every page the state (licensed, no licence, expired, more displays than licensed, or the
// profile's name not the licensed institute's), and the page shows it in its header. It does NOT stop a class
// in the middle of an exercise; whether a lapsed licence should stop the simulator is the seller's decision.
//
// Limit, stated plainly: the classroom server is plain JavaScript on the institute's own computer. Anyone willing
// to edit it can remove the check. The licence keeps honest users honest and makes copying visible (the licensed
// name is on the screen and the printed reports); it is not copy protection.
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign, verify } from "node:crypto";

export const LICENCE_KIND = "radar-sim-licence";
/** A display counts as working when it has sent its status within this time, ms. */
export const ACTIVE_WINDOW_MS = 3 * 60 * 1000;

/** The text that is signed: the licence's fields in a fixed order, so that the same licence always signs the same. */
export function licenceText(l) {
  return JSON.stringify({ id: l.id, institute: l.institute, stations: l.stations, issued: l.issued, expires: l.expires });
}

export function makeKeys() {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  return { privatePem: privateKey.export({ type: "pkcs8", format: "pem" }).toString(), publicPem: publicKey.export({ type: "spki", format: "pem" }).toString() };
}

/** The errors in a licence's fields, before it is signed or after it is read. */
export function licenceFieldErrors(l) {
  const out = [];
  if (!l || typeof l !== "object") return ["The licence is not an object."];
  if (typeof l.id !== "string" || l.id.trim() === "") out.push("id: missing");
  if (typeof l.institute !== "string" || l.institute.trim() === "") out.push("institute: missing");
  if (!Number.isInteger(l.stations) || l.stations < 1) out.push("stations: must be a whole number, 1 or more");
  if (typeof l.issued !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(l.issued)) out.push("issued: must be a date, YYYY-MM-DD");
  if (typeof l.expires !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(l.expires)) out.push("expires: must be a date, YYYY-MM-DD");
  return out;
}

/** A licence file: the licence and its signature. */
export function signLicence(l, privatePem) {
  const errors = licenceFieldErrors(l);
  if (errors.length) throw new Error(`Licence not issued: ${errors.join("; ")}`);
  const licence = { id: l.id, institute: l.institute, stations: l.stations, issued: l.issued, expires: l.expires };
  const signature = sign(null, Buffer.from(licenceText(licence)), createPrivateKey(privatePem)).toString("base64");
  return { kind: LICENCE_KIND, licence, signature };
}

/** Whether a licence file is genuine: signed by the key whose public half is given, with sound fields. */
export function checkLicenceFile(file, publicPem) {
  if (!file || file.kind !== LICENCE_KIND || typeof file.signature !== "string") return { ok: false, reason: "not a licence file" };
  const errors = licenceFieldErrors(file.licence);
  if (errors.length) return { ok: false, reason: `the licence's fields are wrong (${errors.join("; ")})` };
  let good = false;
  try {
    good = verify(null, Buffer.from(licenceText(file.licence)), createPublicKey(publicPem), Buffer.from(file.signature, "base64"));
  } catch {
    good = false;
  }
  return good ? { ok: true, reason: "" } : { ok: false, reason: "the signature does not match (the file was changed, or made with another key)" };
}

/**
 * The state the pages are told. `publicPem` null: this build has no licence key, so licensing is off ("off").
 * `licenceFile` null: no licence installed. `today` is YYYY-MM-DD by the server's clock; a licence is good up to
 * and including its expiry date. `active` is the number of displays working now; `profileName` the name in the
 * institute profile, if there is one.
 */
export function licenceState({ publicPem, licenceFile, today, active, profileName }) {
  if (!publicPem) return { state: "off", text: "" };
  if (!licenceFile) return { state: "none", text: "NO LICENCE" };
  const c = checkLicenceFile(licenceFile, publicPem);
  if (!c.ok) return { state: "invalid", text: "LICENCE NOT VALID", reason: c.reason };
  const l = licenceFile.licence;
  const base = { institute: l.institute, stations: l.stations, expires: l.expires, active };
  if (today > l.expires) return { state: "expired", text: `LICENCE EXPIRED ${l.expires}`, ...base };
  if (profileName && profileName.trim().toLowerCase() !== l.institute.trim().toLowerCase()) return { state: "mismatch", text: "PROFILE NOT THE LICENSED INSTITUTE", ...base };
  if (active > l.stations) return { state: "over", text: `${active} DISPLAYS, LICENSED FOR ${l.stations}`, ...base };
  return { state: "ok", text: "", ...base };
}
