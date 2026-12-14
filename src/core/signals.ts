/**
 * Whistle signals of the collision regulations (COLREG 1972).
 *
 *  - Rule 32: a short blast lasts about one second; a prolonged blast four to six seconds.
 *  - Rule 34 (vessels in sight of one another): one short blast "I am altering my course to
 *    starboard"; two short "to port"; three short "I am operating astern propulsion"; at least
 *    five short and rapid blasts when in doubt about the other vessel's action.
 *  - Rule 35 (restricted visibility), power-driven vessel: making way, one prolonged blast at
 *    intervals of not more than 2 minutes; under way but stopped, two prolonged blasts about
 *    2 seconds apart, at intervals of not more than 2 minutes.
 *  - Annex III: the whistle's fundamental frequency is 70-200 Hz for a vessel of 200 m or more,
 *    130-350 Hz for 75 m to under 200 m, and 250-700 Hz for under 75 m.
 */
export const SHORT_BLAST_S = 1;
export const PROLONGED_BLAST_S = 5;
/** Silence between the blasts of one signal, seconds. */
export const BLAST_GAP_S = 1;
/** Rule 35: about two seconds between the two prolonged blasts of a vessel under way but stopped. */
export const STOPPED_GAP_S = 2;
export const FOG_SIGNAL_INTERVAL_S = 120;

export type SignalId = "starboard" | "port" | "astern" | "doubt" | "fog-making-way" | "fog-stopped";

export interface WhistleSignal {
  id: SignalId;
  label: string;
  meaning: string;
  /** Blast lengths in seconds, in order. */
  blasts: number[];
  /** Silence between blasts, seconds. */
  gap: number;
}

export const WHISTLE_SIGNALS: WhistleSignal[] = [
  { id: "starboard", label: "1 SHORT", meaning: "I am altering my course to starboard (Rule 34)", blasts: [SHORT_BLAST_S], gap: BLAST_GAP_S },
  { id: "port", label: "2 SHORT", meaning: "I am altering my course to port (Rule 34)", blasts: [SHORT_BLAST_S, SHORT_BLAST_S], gap: BLAST_GAP_S },
  { id: "astern", label: "3 SHORT", meaning: "I am operating astern propulsion (Rule 34)", blasts: [SHORT_BLAST_S, SHORT_BLAST_S, SHORT_BLAST_S], gap: BLAST_GAP_S },
  { id: "doubt", label: "5 SHORT", meaning: "In doubt about your intentions or action (Rule 34)", blasts: [SHORT_BLAST_S, SHORT_BLAST_S, SHORT_BLAST_S, SHORT_BLAST_S, SHORT_BLAST_S], gap: 0.5 },
  { id: "fog-making-way", label: "1 PROLONGED", meaning: "Restricted visibility: power-driven vessel making way (Rule 35)", blasts: [PROLONGED_BLAST_S], gap: BLAST_GAP_S },
  { id: "fog-stopped", label: "2 PROLONGED", meaning: "Restricted visibility: under way but stopped (Rule 35)", blasts: [PROLONGED_BLAST_S, PROLONGED_BLAST_S], gap: STOPPED_GAP_S },
];

export const whistleSignal = (id: SignalId): WhistleSignal => WHISTLE_SIGNALS.find((s) => s.id === id)!;

/** Total time a signal takes to sound, seconds. */
export function signalDuration(s: WhistleSignal): number {
  return s.blasts.reduce((a, b) => a + b, 0) + s.gap * (s.blasts.length - 1);
}

/** The fog signal a power-driven vessel should be sounding at this speed through the water. */
export function fogSignalFor(speedThroughWaterKn: number): SignalId {
  return Math.abs(speedThroughWaterKn) > 0.2 ? "fog-making-way" : "fog-stopped";
}

/**
 * Telling apart the blasts given by hand on a whistle key (a push button of the ship control unit, held down for
 * as long as the whistle should sound). Rule 32 says a short blast lasts "about one second" and a prolonged blast
 * "from four to six seconds"; it does not say where "about one second" ends. PLACEHOLDERS for the institute to
 * confirm: they decide whether a signal counts in the marking. Only the prolonged blast's four to six seconds are
 * the rule's own figures.
 */
export interface BlastTiming {
  /** Longest blast taken as a short blast, seconds (placeholder for "about one second"). */
  shortMaxS: number;
  /** Shortest and longest blast taken as a prolonged blast, seconds (Rule 32(c)). */
  prolongedMinS: number;
  prolongedMaxS: number;
  /** Silence after which the blasts given so far make one signal, seconds (placeholder; more than the "about 2 seconds" of Rule 35(b)). */
  endGapS: number;
  /** A press shorter than this is the switch bouncing, not a blast, seconds (placeholder). */
  minBlastS: number;
}

export const BLAST_TIMING: BlastTiming = { shortMaxS: 2, prolongedMinS: 4, prolongedMaxS: 6, endGapS: 3, minBlastS: 0.15 };

export type BlastKind = "short" | "prolonged" | "unclear";

/** What kind of blast a blast of this length is: short, prolonged, or neither. */
export function blastKind(lengthS: number, t: BlastTiming = BLAST_TIMING): BlastKind {
  if (lengthS <= t.shortMaxS) return "short";
  if (lengthS >= t.prolongedMinS && lengthS <= t.prolongedMaxS) return "prolonged";
  return "unclear";
}

export interface HeardSignal {
  /** The signal the blasts make, or null when they make none of WHISTLE_SIGNALS. */
  id: SignalId | null;
  kinds: BlastKind[];
  /** For the trainee and the record: the blasts, their lengths, and what they mean (or why they mean nothing). */
  text: string;
}

/**
 * The signal that blasts of these lengths (seconds, in order) make: one, two or three short blasts (Rule 34(a)),
 * five or more short blasts (Rule 34(d); how rapid they are is not checked), one or two prolonged blasts
 * (Rule 35(a) and (b); the interval between the two is not checked). Anything else is described but is not taken
 * as a signal: four short blasts, three or more prolonged, short and prolonged mixed (the overtaking signals of
 * Rule 34(c) are not among the signals this simulator knows), or a blast that is neither short nor prolonged.
 */
export function recogniseBlasts(lengthsS: readonly number[], t: BlastTiming = BLAST_TIMING): HeardSignal {
  const kinds = lengthsS.map((l) => blastKind(l, t));
  const lens = lengthsS.map((l) => `${l.toFixed(1)} s`).join(", ");
  const n = kinds.length;
  const all = (k: BlastKind): boolean => n > 0 && kinds.every((x) => x === k);
  const said = (id: SignalId): HeardSignal => {
    const s = whistleSignal(id);
    const k = all("short") ? "short" : "prolonged";
    return { id, kinds, text: `${n} ${k} blast${n > 1 ? "s" : ""} (${lens}): ${s.meaning}.` };
  };
  if (all("short")) {
    if (n === 1) return said("starboard");
    if (n === 2) return said("port");
    if (n === 3) return said("astern");
    if (n >= 5) return said("doubt");
  }
  if (all("prolonged")) {
    if (n === 1) return said("fog-making-way");
    if (n === 2) return said("fog-stopped");
  }
  const unclear = lengthsS.filter((_, i) => kinds[i] === "unclear");
  const why = n === 0
    ? "no blast"
    : unclear.length > 0
      ? `${unclear.length === 1 ? "a blast" : `${unclear.length} blasts`} neither short (up to ${t.shortMaxS} s) nor prolonged (${t.prolongedMinS} to ${t.prolongedMaxS} s)`
      : all("short")
        ? `${n} short blasts`
        : all("prolonged")
          ? `${n} prolonged blasts`
          : "short and prolonged blasts together";
  return { id: null, kinds, text: `${n} blast${n === 1 ? "" : "s"} (${lens}): ${why}, not one of the signals of rules 34 and 35 this simulator knows.` };
}

/** Whistle frequency (Hz) for a ship of this length, taken in the middle of the Annex III band. */
export function whistleFrequencyHz(lengthM: number): number {
  if (lengthM >= 200) return 135;
  if (lengthM >= 75) return 240;
  return 475;
}
