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
