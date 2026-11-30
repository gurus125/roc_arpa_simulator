import { buildLabel, institute, readEmbedded, setBuildInfo, setInstitute } from "../train/index";

/**
 * Reads the institute profile and the build stamp the build (or the classroom server) put into the page. Imported
 * first by main.ts, so that the store is made with the institute's own scoring settings.
 */
const embedded = readEmbedded((id) => (typeof document === "undefined" ? null : document.getElementById(id)?.textContent ?? null));
setInstitute(embedded.profile);
setBuildInfo(embedded.build);

/** Errors in the institute profile, for the page to show; empty when there is none or it is good. */
export const profileErrors: string[] = embedded.errors;

/** Put the institute's short name in the header and the version in the foot of the page. */
export function showInstitute(): void {
  const p = institute();
  const inst = document.getElementById("hdrInst");
  if (inst) {
    inst.textContent = p ? `· ${p.shortName ?? p.name} ` : profileErrors.length > 0 ? "· INSTITUTE PROFILE NOT USED " : "";
    inst.title = profileErrors.length > 0 ? `The institute profile has errors, so the placeholders are in force:\n${profileErrors.join("\n")}` : "";
  }
  const ver = document.getElementById("buildVer");
  if (ver) ver.textContent = `v${buildLabel()}`;
  if (profileErrors.length > 0) console.error(`Institute profile not used:\n${profileErrors.join("\n")}`);
}

/** What the classroom server says of its licence (server/licence.mjs). */
interface LicenceNow {
  state: "off" | "none" | "invalid" | "expired" | "mismatch" | "over" | "ok";
  text: string;
  reason?: string;
  institute?: string;
  stations?: number;
  expires?: string;
  active?: number;
}

/** The header's line for a licence state: empty when there is nothing to say. */
export function licenceBadge(l: LicenceNow | null): { text: string; title: string } {
  if (!l || l.state === "off" || l.state === "ok") return { text: "", title: "" };
  const what: Record<string, string> = {
    none: "This classroom server has no licence. Put the licence file from the supplier in the server's data folder as licence.json.",
    invalid: `The licence file is not valid${l.reason ? `: ${l.reason}` : ""}.`,
    expired: `The licence for ${l.institute ?? ""} ran until ${l.expires ?? ""}. Ask the supplier to renew it.`,
    mismatch: `The licence is for ${l.institute ?? ""}, but the institute profile names another institute.`,
    over: `${l.active ?? 0} displays are working; the licence is for ${l.stations ?? 0}.`,
  };
  return { text: l.text, title: what[l.state] ?? "" };
}

/**
 * Ask the classroom server for its licence now and every minute, and show any problem in the header. A page not
 * served by a classroom server (a file, a hosted copy) has none to ask, and shows nothing.
 */
export function watchLicence(): void {
  if (typeof location === "undefined" || !/^https?:$/.test(location.protocol)) return;
  const ask = (): void => {
    void fetch("/api/licence", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<LicenceNow>) : null))
      .catch(() => null)
      .then((l) => {
        const el = document.getElementById("hdrLicence");
        if (!el) return;
        const b = licenceBadge(l && typeof l.state === "string" ? l : null);
        el.hidden = b.text === "";
        el.textContent = b.text ? ` ${b.text} ` : "";
        el.title = b.title;
      });
  };
  ask();
  setInterval(ask, 60_000);
}
