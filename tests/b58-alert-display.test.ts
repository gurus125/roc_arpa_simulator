import { describe, expect, it } from "vitest";
import { alertDisplay, AlertRow } from "../src/ui/alerts-view";

// What the alert box and the header show, after IEC 62288:2014 Table 2 and MSC.302(87) 7.3, 7.4: unacknowledged
// alarms and warnings flash, alarms first; an acknowledged alarm or warning stays shown, steady, while its cause is
// there; a caution is steady. Expected texts written out by hand.
const row = (key: string, priority: AlertRow["priority"], acked: boolean, raisedAt: number, text = key): AlertRow => ({ key, text, priority, acked, raisedAt });

describe("alert box and header", () => {
  it("shows nothing when there is no alert", () => {
    expect(alertDisplay([])).toMatchObject({ shown: null, priority: "", flashing: false, text: "NO ALARM", header: "No Alarms" });
  });
  it("flashes the unacknowledged alarm before any warning, and counts what waits", () => {
    const d = alertDisplay([row("w1", "warning", false, 10, "Lost target 3"), row("a1", "alarm", false, 20, "CPA/TCPA target 2")]);
    expect(d).toMatchObject({ priority: "alarm", flashing: true, text: "2 ALERTS: ALARM: CPA/TCPA target 2", header: "2 ALARM" });
  });
  it("keeps an acknowledged alarm shown, steady, while its cause is there (not NO ALARM)", () => {
    const d = alertDisplay([row("a1", "alarm", true, 20, "CPA/TCPA target 2")]);
    expect(d).toMatchObject({ priority: "alarm", flashing: false, text: "ALARM (ACK): CPA/TCPA target 2", header: "ALARM (ACK)" });
  });
  it("shows a new unacknowledged warning, flashing, over an acknowledged alarm", () => {
    const d = alertDisplay([row("a1", "alarm", true, 20, "CPA/TCPA target 2"), row("w1", "warning", false, 30, "Lost target 3")]);
    expect(d).toMatchObject({ priority: "warning", flashing: true, text: "WARNING: Lost target 3", header: "WARNING" });
  });
  it("shows an acknowledged alarm before an acknowledged warning, and a caution only when nothing else is active", () => {
    expect(alertDisplay([row("w1", "warning", true, 5), row("a1", "alarm", true, 9, "CPA")]).text).toBe("2 ALERTS: ALARM (ACK): CPA");
    expect(alertDisplay([row("c1", "caution", false, 5, "Capacity nearly full")])).toMatchObject({ priority: "caution", flashing: false, text: "CAUTION: Capacity nearly full", header: "CAUTION" });
    expect(alertDisplay([row("c1", "caution", false, 5), row("w1", "warning", true, 6, "Lost target 3")]).text).toBe("WARNING (ACK): Lost target 3");
  });
});
