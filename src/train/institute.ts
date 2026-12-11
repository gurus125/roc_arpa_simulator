import { PLACEHOLDER_SCORING, SETUP_LIMITS, ScoringConfig } from "./session";
import { ROC_LIMITS, RocLimits } from "../roc/index";

/**
 * The institute profile: what one institute sets once, at installation, so that the same build can be sold to
 * several institutes without changing the code. It is a JSON file (see docs/INSTITUTE-PROFILE.md):
 *   - put into the page when it is built:   INSTITUTE=path/to/institute.json npm run build
 *   - or, on a classroom server, as data/institute.json: the server puts it into the page it serves.
 *
 * The scoring settings in a profile are the INSTITUTE'S OWN marking scheme. None is shipped: without a profile
 * the placeholders of PLACEHOLDER_SCORING stay in force, and every sheet still says that they are placeholders.
 * The instructor station can still change the settings afterwards; the profile only gives the starting values
 * and the values that "reset" goes back to.
 */
export interface InstituteProfile {
  /** Full name, printed at the head of every report. */
  name: string;
  /** A short name for the page header, at most 24 characters. Left out: the full name. */
  shortName?: string;
  /** Address and contact lines, printed under the name. */
  address?: string[];
  /** A small logo for the head of the reports, as a data: URL of a PNG, JPEG or SVG image (at most 200 KB). */
  logo?: string;
  /** A line printed at the foot of every report, e.g. the course approval reference the institute holds. */
  reportFooter?: string;
  /** The institute's own marking scheme: any part left out keeps the placeholder. */
  scoring?: DeepPartial<ScoringConfig>;
}

type DeepPartial<T> = { [K in keyof T]?: NonNullable<T[K]> extends object ? DeepPartial<NonNullable<T[K]>> : T[K] };

/** What the build stamps into the page: which version made a record or a report. */
export interface BuildInfo {
  version: string;
  /** Date of the build, ISO. */
  date: string;
  /** Short git commit of the source, or "" when it was not built from a git checkout. */
  commit: string;
}

export const UNKNOWN_BUILD: BuildInfo = { version: "dev", date: "", commit: "" };

const MAX_LOGO_CHARS = 200 * 1024 * 1.4;
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const num = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

const SCORING_NUMBERS = ["substantialTurnDeg", "substantialSpeedCut"] as const;
const TOL_KEYS = Object.keys(PLACEHOLDER_SCORING.tol) as (keyof ScoringConfig["tol"])[];
const POINT_KEYS = Object.keys(PLACEHOLDER_SCORING.points) as (keyof ScoringConfig["points"])[];
const ROC_KEYS = Object.keys(ROC_LIMITS) as (keyof RocLimits)[];

/**
 * Read a profile from parsed JSON. Returns the profile, or the list of what is wrong with it: a profile with any
 * error is refused as a whole, so that a mistyped pass mark is not silently left at the placeholder.
 */
export function parseInstituteProfile(x: unknown): { profile: InstituteProfile; errors: [] } | { profile: null; errors: string[] } {
  const errors: string[] = [];
  if (!isObj(x)) return { profile: null, errors: ["The profile is not a JSON object."] };
  const known = new Set(["name", "shortName", "address", "logo", "reportFooter", "scoring", "$comment"]);
  for (const k of Object.keys(x)) if (!known.has(k)) errors.push(`Unknown field "${k}".`);
  if (typeof x.name !== "string" || x.name.trim() === "") errors.push(`"name" must be the institute's name.`);
  if (x.shortName !== undefined && (typeof x.shortName !== "string" || x.shortName.length > 24)) errors.push(`"shortName" must be text of at most 24 characters.`);
  if (x.address !== undefined && !(Array.isArray(x.address) && x.address.every((l) => typeof l === "string"))) errors.push(`"address" must be a list of lines of text.`);
  if (x.reportFooter !== undefined && typeof x.reportFooter !== "string") errors.push(`"reportFooter" must be text.`);
  if (x.logo !== undefined) {
    if (typeof x.logo !== "string" || !/^data:image\/(png|jpeg|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(x.logo)) errors.push(`"logo" must be a data: URL of a PNG, JPEG or SVG image, base64.`);
    else if (x.logo.length > MAX_LOGO_CHARS) errors.push(`"logo" is larger than 200 KB.`);
  }
  if (x.scoring !== undefined) errors.push(...scoringErrors(x.scoring));
  if (errors.length > 0) return { profile: null, errors };
  return { profile: x as unknown as InstituteProfile, errors: [] };
}

function scoringErrors(s: unknown): string[] {
  const out: string[] = [];
  if (!isObj(s)) return [`"scoring" must be an object.`];
  const known = new Set(["tol", "points", "passPercent", ...SCORING_NUMBERS, "setup", "roc", "timeLimits"]);
  for (const k of Object.keys(s)) if (!known.has(k)) out.push(`Unknown field "scoring.${k}".`);
  const positive = (where: string, o: unknown, keys: readonly string[]): void => {
    if (o === undefined) return;
    if (!isObj(o)) {
      out.push(`"${where}" must be an object.`);
      return;
    }
    for (const k of Object.keys(o)) {
      if (!keys.includes(k)) out.push(`Unknown field "${where}.${k}".`);
      else if (!num(o[k]) || (o[k] as number) < 0) out.push(`"${where}.${k}" must be a number, 0 or more.`);
    }
  };
  positive("scoring.tol", s.tol, TOL_KEYS);
  positive("scoring.points", s.points, POINT_KEYS);
  for (const k of SCORING_NUMBERS) if (s[k] !== undefined && (!num(s[k]) || (s[k] as number) < 0)) out.push(`"scoring.${k}" must be a number, 0 or more.`);
  if (s.passPercent !== undefined && s.passPercent !== null && (!num(s.passPercent) || s.passPercent < 0 || s.passPercent > 100)) out.push(`"scoring.passPercent" must be a percentage from 0 to 100, or null.`);
  if (s.setup !== undefined) positive("scoring.setup", s.setup, ["speckleMin", "speckleMax", "tuningTol", "minBrilliance", "clutterZero"]);
  if (s.roc !== undefined) positive("scoring.roc", s.roc, ROC_KEYS);
  if (s.timeLimits !== undefined) {
    if (!isObj(s.timeLimits)) out.push(`"scoring.timeLimits" must be an object of minutes by exercise id.`);
    else for (const [k, v] of Object.entries(s.timeLimits)) if (v !== null && (!num(v) || v <= 0)) out.push(`"scoring.timeLimits.${k}" must be minutes, more than 0, or null.`);
  }
  return out;
}

/** The scoring settings of a profile laid over the placeholders. A new object: neither argument is changed. */
export function profileScoring(p: InstituteProfile | null, base: ScoringConfig = PLACEHOLDER_SCORING): ScoringConfig {
  const out = JSON.parse(JSON.stringify(base)) as ScoringConfig;
  const s = p?.scoring;
  if (!s) return out;
  Object.assign(out.tol, s.tol ?? {});
  Object.assign(out.points, s.points ?? {});
  if (s.passPercent !== undefined) out.passPercent = s.passPercent;
  for (const k of SCORING_NUMBERS) if (s[k] !== undefined) out[k] = s[k]!;
  if (s.setup) out.setup = { ...(out.setup ?? SETUP_LIMITS), ...s.setup };
  if (s.roc) out.roc = { ...ROC_LIMITS, ...(out.roc ?? {}), ...s.roc };
  if (s.timeLimits) out.timeLimits = { ...(out.timeLimits ?? {}), ...(s.timeLimits as Record<string, number | null>) };
  return out;
}

// ---------------------------------------------------------------- the profile and build in force on this page

let active: InstituteProfile | null = null;
let build: BuildInfo = UNKNOWN_BUILD;

export function setInstitute(p: InstituteProfile | null): void {
  active = p;
}
export const institute = (): InstituteProfile | null => active;
export function setBuildInfo(b: BuildInfo): void {
  build = b;
}
export const buildInfo = (): BuildInfo => build;
/** The scoring settings a new store starts with, and that "reset" goes back to. */
export const defaultScoring = (): ScoringConfig => profileScoring(active);

/** "0.2.0 (2026-11-30, a1b2c3d)": the version as printed on the screen, the records and the reports. */
export function buildLabel(b: BuildInfo = build): string {
  const extra = [b.date.slice(0, 10), b.commit].filter(Boolean).join(", ");
  return extra ? `${b.version} (${extra})` : b.version;
}

const esc = (s: string): string => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

/**
 * A printed document with the institute's letterhead at the top and the version and the institute's footer at the
 * foot. Without a profile only the version line is added. The document must have a <body> and a </body>.
 */
export function withLetterhead(html: string, p: InstituteProfile | null = active, b: BuildInfo = build): string {
  const head = p
    ? `<div class="letterhead" style="display:flex;gap:12px;align-items:center;border-bottom:1px solid #999;padding-bottom:6px;margin-bottom:10px">` +
      (p.logo ? `<img src="${esc(p.logo)}" alt="" style="max-height:48px;max-width:120px">` : "") +
      `<div><div style="font-weight:600;font-size:15px">${esc(p.name)}</div>` +
      (p.address?.length ? `<div style="font-size:11px;color:#555">${p.address.map(esc).join(" &middot; ")}</div>` : "") +
      `</div></div>`
    : "";
  const foot =
    `<div class="build-foot" style="margin-top:14px;border-top:1px solid #ccc;padding-top:4px;font-size:10px;color:#666">` +
    (p?.reportFooter ? `${esc(p.reportFooter)}<br>` : "") +
    `Made by the ROC / ARPA training simulator, version ${esc(buildLabel(b))}. Training simulator, not type approved, not for navigation.</div>`;
  const withHead = html.replace(/<body([^>]*)>/i, (m) => `${m}${head}`);
  const i = withHead.toLowerCase().lastIndexOf("</body>");
  return i < 0 ? withHead + foot : withHead.slice(0, i) + foot + withHead.slice(i);
}

/** The id of the script element that carries each of them in the built page. */
export const PROFILE_ELEMENT_ID = "institute-profile";
export const BUILD_ELEMENT_ID = "build-info";

/**
 * Read the profile and the build stamp from the page. A broken profile is not used, and its errors are returned so
 * that the page can say why the institute's settings are missing.
 */
export function readEmbedded(text: (id: string) => string | null): { profile: InstituteProfile | null; build: BuildInfo; errors: string[] } {
  let b = UNKNOWN_BUILD;
  try {
    const x = JSON.parse(text(BUILD_ELEMENT_ID) ?? "null") as unknown;
    if (isObj(x) && typeof x.version === "string") b = { version: x.version, date: typeof x.date === "string" ? x.date : "", commit: typeof x.commit === "string" ? x.commit : "" };
  } catch {
    // No build stamp: a development page.
  }
  const raw = (text(PROFILE_ELEMENT_ID) ?? "").trim();
  if (raw === "" || raw === "null") return { profile: null, build: b, errors: [] };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { profile: null, build: b, errors: ["The institute profile is not valid JSON."] };
  }
  const r = parseInstituteProfile(parsed);
  return { profile: r.profile, build: b, errors: r.errors };
}
