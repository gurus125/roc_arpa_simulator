import type { AttemptRow, AttentionFlag, Batch, Frame, ProgressReport, ScoringConfig, SessionRecord } from "../train/index";
import { isSessionRecord } from "../train/record";

const allStrings = (...v: unknown[]): boolean => v.every((x) => typeof x === "string");
const finite = (...v: unknown[]): boolean => v.every((x) => typeof x === "number" && Number.isFinite(x));

/** A display's status as the instructor station and the other displays read it. */
function isStationStatus(x: unknown): x is StationStatus {
  const s = x as Partial<StationStatus> | null;
  return !!s && typeof s === "object" && allStrings(s.station, s.batch, s.exercise, s.answered, s.scenario) && Array.isArray(s.students) && s.students.every((n) => typeof n === "string") &&
    finite(s.time, s.hdg, s.spd, s.ordC, s.ordS, s.rangeNm, s.tracks, s.at) && Array.isArray(s.alarms) && !!s.own && finite(s.own.e, s.own.n, s.own.cog, s.own.sog) &&
    Array.isArray(s.tg) && s.tg.every((t) => t && finite(t.e, t.n) && typeof t.name === "string");
}

/** The class settings as a display reads them. */
function isClassConfig(x: unknown): x is ClassConfig {
  const c = x as Partial<ClassConfig> | null;
  return !!c && typeof c === "object" && Array.isArray(c.batches) && c.batches.every((b) => b && allStrings(b.id, b.name) && Array.isArray(b.students) && Array.isArray(b.assigned)) && !!c.scoring && typeof c.scoring === "object";
}
import type { ShipBehaviour } from "../engine/index";

/**
 * Link between student displays and the instructor station.
 *  - Same computer: browser tabs talk through a BroadcastChannel (works when the page is opened as a file).
 *  - Classroom network: when the page is served by `npm run serve`, messages also go through that server.
 * Messages are small status summaries and instructor commands. Nothing here is secure: classroom use only.
 */
export interface StationStatus {
  station: string;
  students: string[];
  batch: string;
  exercise: string;
  time: number;
  running: boolean;
  hdg: number;
  spd: number;
  ordC: number;
  ordS: number;
  rangeNm: number;
  tracks: number;
  alarms: string[];
  answered: string;
  /** Scenario in use and own ship's real position and motion over the ground, for linked own-ship exercises. */
  scenario: string;
  joint: boolean;
  own: { e: number; n: number; cog: number; sog: number };
  /** Real positions relative to own ship (NM east, north) for the instructor's small picture. */
  tg: { e: number; n: number; name: string; id?: number }[];
  at: number;
  /** What the instructor should look at on this display now, most urgent first (see train/attention.ts). */
  flags?: AttentionFlag[];
  /** Progress in the exercise, for the class table. */
  prog?: ProgressReport;
  /** The trainee at the controls, and the id of the record being made (for the instructor's observations). */
  ctl?: string;
  recId?: string;
  /** The radar and ARPA settings in use, as short lines, for the instructor's live view. */
  set?: string[];
  /** The collision alarm as set at the display: its limits, and whether the radar and the ARPA can raise it now. */
  lim?: { cpaNm: number; tcpaMin: number; radarOn: boolean; arpa: "on" | "standby" | "off" };
  /** What the simulator has measured so far in a marked exercise, by subject (see train/assess.ts), shown beside the instructor's checklist. */
  ev?: Record<string, string>;
}

/** The radar picture of a display that the instructor is watching, as a JPEG data URL, with the exercise time. */
export interface LivePicture {
  station: string;
  t: number;
  url: string;
}

/** The fault controls an instructor station can set on a display (the ids of the display's own controls). */
export const FAULT_IDS = ["gyroErr", "logErr", "hmErr", "vrmErr", "perf", "logFail", "gyroFail", "gnssFail", "sigVideo", "sigSync", "sigAzimuth", "sigHm", "picFreeze", "anchorDrag", "aisRepeat"] as const;

/** What the instructor station keeps for the whole class and sends to every display: batches and assignments, scoring. */
export interface ClassConfig {
  batches: Batch[];
  scoring: ScoringConfig;
  maxStudentsPerDisplay: number;
  targetHoursPerPair: number | null;
  /** Minutes of exercise time after which the next trainee of a group takes the controls; null or left out: they change by hand. */
  changeoverMin?: number | null;
  /** Trainees must log in with their own name and PIN. */
  requireLogin?: boolean;
}

/** A trainee's first PIN, chosen at a display: its digest, for the instructor station to keep (see train/accounts.ts). */
export interface NewAccount {
  batchId: string;
  name: string;
  digest: string;
}

/** A trainee asks the station for his or her own results; the digest of the PIN shows who is asking. */
export interface HistoryRequest {
  station: string;
  batchId: string;
  name: string;
  digest: string;
}

/** The station's answer: that trainee's attempts, oldest first. */
export interface HistoryReply {
  to: string;
  /** The asking display's identity on the link (the request's `from`): the server gives the reply to it alone. */
  toDisplay?: string;
  name: string;
  rows: AttemptRow[];
  passPercent: number | null;
}

export type Command =
  | { to: string; cmd: "pause" | "run" }
  | { to: string; cmd: "message"; text: string }
  | { to: string; cmd: "radio"; station: string; from: string; text: string }
  /** A voice message on the simulated VHF (ui/voice.ts): a short recorded clip, base64. */
  | { to: string; cmd: "voice"; station: string; from: string; mime: string; audio: string; seconds: number }
  | { to: string; cmd: "weather"; seaState: number; rain: boolean; ducting: boolean; interference: boolean; rainPct?: number; windFrom?: number; windKn?: number; curSet?: number; curDrift?: number; /** Visibility, NM; null: good again; left out: no change. */ visNm?: number | null; /** Swell: from (degrees) and height (m, 0 none). */ swellFrom?: number; swellM?: number; /** Tide: off, streams and height, or height only; hours from HW at the start; neaps 0 to springs 100. */ tide?: "off" | "on" | "height"; tideHw?: number; springsPct?: number }
  /** A vessel of a catalogue type put on the display's picture, at a true bearing and range from its own ship. */
  | { to: string; cmd: "addTarget"; name: string; typeId: string; bearing: number; rangeNm: number; course: number; speed: number }
  | { to: string; cmd: "removeTarget"; id: number }
  /** Random traffic round the display's own ship: the same seed gives every display the same ships. */
  | { to: string; cmd: "traffic"; seed: number; count: number; minNm: number; maxNm: number; threats: number; replace: boolean }
  | { to: string; cmd: "shipRules"; mode: ShipBehaviour; ship?: number | null }
  /** Load this scenario (JSON text), join the linked exercise and start, on every display at the same moment. */
  | { to: string; cmd: "startLinked"; scenarioJson: string }
  | { to: string; cmd: "target"; id: number; course?: number; speed?: number }
  /** The instructor station is watching this display's radar picture (sent every few seconds), or has stopped. */
  | { to: string; cmd: "watch"; on: boolean }
  /** Start a practical examination: these exercises, one after the other. `examId` marks the sitting. */
  | { to: string; cmd: "startExam"; examId: string; name: string; parts: string[] }
  /** Start this exercise (an ARPA, radar or plotting exercise id, or "roc-" and an ROC exercise). */
  | { to: string; cmd: "startExercise"; id: string }
  /** Set these fault controls (FAULT_IDS) to these values. */
  | { to: string; cmd: "faults"; values: Record<string, number | boolean> }
  /** Take the display's exercise back by this many seconds (ships, weather and faults as they were then). */
  | { to: string; cmd: "rewind"; seconds: number }
  /** Start the display's exercise (or its free scenario) again from the beginning. */
  | { to: string; cmd: "restart" }
  /** Practise from a moment of a recorded exercise (ui/app.ts startFromFrame): the exercise's scenario, then the recorded positions. */
  | { to: string; cmd: "startFrom"; exerciseId: string; title: string; frame: Frame }
  /** Move own ship (ui/app.ts moveOwnShip): a distance on a bearing, and a new heading and speed if given. */
  | { to: string; cmd: "move"; bearing: number; rangeNm: number; heading: number | null; speed: number | null }
  /** A track for one of the display's targets: points as true bearing and range from its own ship now, in order. No points: taken off its track. */
  | { to: string; cmd: "track"; id: number; points: { bearing: number; rangeNm: number }[] };

/** `id` marks one message, so that a copy arriving a second way (same-computer channel and server) is dropped. */
type Envelope = (
  | { kind: "status"; status: StationStatus }
  | { kind: "command"; command: Command }
  /** A display's exercise record, for the instructor station (sent when an exercise is finished or its debrief saved). */
  | { kind: "record"; record: SessionRecord }
  /** The instructor station's batches and scoring, for every display. */
  | { kind: "config"; config: ClassConfig }
  | { kind: "picture"; picture: LivePicture }
  | { kind: "account"; account: NewAccount }
  | { kind: "historyRequest"; request: HistoryRequest }
  | { kind: "history"; reply: HistoryReply }
) & {
  id?: string;
  /** Stamped by the classroom server: the sending display's identity (see `Link.token`), and whether it was the instructor station. */
  from?: string | null;
  byInstructor?: boolean;
};

/** After this many failures in a row the server is treated as out of reach; it is then tried again less often. */
const FAILS_BEFORE_OFFLINE = 3;
const POLL_MS = 2000;
const RETRY_MS = 10000;
/** Messages kept for sending while the server is out of reach; the oldest go first beyond this. */
export const MAX_QUEUED = 60;

/** A secret of 32 hexadecimal characters for this page (crypto random where the browser has it). */
function newToken(): string {
  const b = new Uint8Array(16);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(b);
  else for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

export class Link {
  readonly station = `S${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  /**
   * This page's secret on the classroom link, sent with every request and never sent to other displays: the server
   * makes the display's identity from it, so no display can send as another. A new one each time the page opens.
   */
  private readonly token = newToken();
  /** Headers that show the server this is the instructor station (the station key or a login); empty on a display. */
  auth: () => Record<string, string> = () => ({});
  private statusListeners: ((s: StationStatus) => void)[] = [];
  addStatusListener(f: (s: StationStatus) => void): void {
    this.statusListeners.push(f);
  }
  onCommand: (c: Command) => void = () => {};
  /** `from`: the sending display's identity, stamped by the server (undefined on the same-computer channel). */
  onRecord: (r: SessionRecord, from?: string | null) => void = () => {};
  onConfig: (c: ClassConfig) => void = () => {};
  onPicture: (p: LivePicture) => void = () => {};
  onAccount: (a: NewAccount) => void = () => {};
  onHistoryRequest: (r: HistoryRequest, from?: string | null) => void = () => {};
  onHistory: (r: HistoryReply) => void = () => {};
  /** "server", "server out of reach (trying again)", "same computer only", "no classroom server at this address ..." or "off". */
  mode = "off";
  private bc: BroadcastChannel | null = null;
  /** The page came from the classroom server, so messages also go through it. */
  private http = false;
  private since = 0;
  private fails = 0;
  private lastTry = 0;
  private contacted = false;
  private sent = 0;
  private seen: string[] = [];
  /** The page came from a web site that has no classroom server (a hosted copy): only the same-computer channel works. */
  private noServer = false;
  /**
   * Messages that must reach the server even when it was out of reach as they were sent: exercise records (the
   * latest copy of each), new trainee accounts and the station's class settings (the latest only). They are sent
   * when the server answers again. Commands, statuses and pictures are not kept: sent late, they would be stale
   * (a "pause" arriving an hour later) or wrong.
   */
  private queue: Envelope[] = [];
  /** When this page opened, by its own clock (only differences of it are used). */
  private readonly openedAt = Date.now();
  private flushing = false;
  /** How many messages wait to be sent to the server. */
  get waiting(): number {
    return this.queue.length;
  }

  constructor() {
    try {
      this.bc = new BroadcastChannel("radar-sim-link");
      this.bc.onmessage = (ev) => this.receive(ev.data as Envelope);
      this.mode = "same computer only";
    } catch {
      this.bc = null;
    }
    this.http = typeof location !== "undefined" && location.protocol.startsWith("http");
    if (this.http) {
      this.mode = "server";
      // At once, then every POLL_MS: the first contact decides which waiting commands are this page's.
      setTimeout(() => void this.poll(), 0);
      setInterval(() => void this.poll(), POLL_MS);
    }
  }

  private receive(m: Envelope): void {
    if (!m || typeof m !== "object") return;
    if (m.id) {
      if (this.seen.includes(m.id)) return; // already had it by the other way
      this.seen.push(m.id);
      if (this.seen.length > 400) this.seen.splice(0, 200);
    }
    // Anything not of the right shape is dropped: a damaged or made-up message must not stop this page.
    if (m.kind === "status" && isStationStatus(m.status) && m.status.station !== this.station) for (const f of this.statusListeners) f(m.status);
    if (m.kind === "command" && m.command && typeof m.command.cmd === "string" && (m.command.to === this.station || m.command.to === "all")) this.onCommand(m.command);
    if (m.kind === "record" && isSessionRecord(m.record)) this.onRecord(m.record, m.from);
    if (m.kind === "config" && isClassConfig(m.config)) this.onConfig(m.config);
    if (m.kind === "picture" && m.picture && typeof m.picture.station === "string" && typeof m.picture.url === "string" && m.picture.url.startsWith("data:image/") && m.picture.station !== this.station) this.onPicture(m.picture);
    if (m.kind === "account" && m.account && allStrings(m.account.name, m.account.batchId, m.account.digest)) this.onAccount(m.account);
    if (m.kind === "historyRequest" && m.request && allStrings(m.request.station, m.request.batchId, m.request.name, m.request.digest) && m.request.station !== this.station) this.onHistoryRequest(m.request, m.from);
    if (m.kind === "history" && m.reply && typeof m.reply.name === "string" && Array.isArray(m.reply.rows) && m.reply.to === this.station) this.onHistory(m.reply);
  }

  private send(m0: Envelope): void {
    const m: Envelope = { ...m0, id: `${this.station}-${++this.sent}` };
    this.seen.push(m.id!);
    this.bc?.postMessage(m);
    if (!this.http || this.noServer) return;
    const mustArrive = m.kind === "record" || m.kind === "config" || m.kind === "account";
    if (this.fails >= FAILS_BEFORE_OFFLINE || (mustArrive && this.queue.length > 0)) {
      // Out of reach, or older messages of this sort still wait: keep it, in order, for when the server answers.
      // (A status or picture is simply not sent while out of reach: the next one will be.)
      this.keep(m);
      return;
    }
    this.post(m).then((ok) => {
      if (!ok) {
        this.failed();
        this.keep(m);
      }
    });
  }

  /** Send one message to the server; true when it took it. */
  private post(m: Envelope): Promise<boolean> {
    return fetch("/api/post", { method: "POST", headers: this.headers(), body: JSON.stringify(m) }).then((r) => r.ok, () => false);
  }

  private headers(): Record<string, string> {
    return { "x-display-token": this.token, ...this.auth() };
  }

  /** Keep a message for later, if it is one that must arrive (see `queue`). */
  private keep(m: Envelope): void {
    if (m.kind === "record") this.queue = this.queue.filter((q) => !(q.kind === "record" && q.record.id === m.record.id));
    else if (m.kind === "config") this.queue = this.queue.filter((q) => q.kind !== "config");
    else if (m.kind !== "account") return;
    this.queue.push(m);
    while (this.queue.length > MAX_QUEUED) this.queue.shift();
  }

  /** Send what was kept, oldest first, until the server refuses one or all have gone. */
  private async flush(): Promise<void> {
    if (this.flushing) return;
    this.flushing = true;
    try {
      while (this.queue.length > 0) {
        const m = this.queue[0]!;
        if (!(await this.post(m))) {
          this.failed();
          break;
        }
        if (this.queue[0] === m) this.queue.shift();
      }
    } finally {
      this.flushing = false;
    }
  }

  private failed(): void {
    if (++this.fails >= FAILS_BEFORE_OFFLINE) this.mode = "server out of reach (trying again)";
  }

  private async poll(): Promise<void> {
    if (!this.http || this.noServer) return;
    // Out of reach: keep trying, but less often, and come back by itself when the server answers.
    const now = Date.now();
    if (this.fails >= FAILS_BEFORE_OFFLINE && now - this.lastTry < RETRY_MS) return;
    this.lastTry = now;
    try {
      const r = await fetch(`/api/poll?since=${this.since}`, { headers: this.headers() });
      if (r.status === 404 && !this.contacted) {
        // A hosted copy of the page (on a web site, not the classroom server): there is nothing to poll.
        this.noServer = true;
        this.mode = "no classroom server at this address (a hosted copy): linked only with tabs of this browser on this computer";
        return;
      }
      if (!r.ok) return this.failed();
      const d = (await r.json()) as { seq: number; now?: number; messages: (Envelope & { serverAt?: number })[] };
      this.fails = 0;
      this.mode = this.queue.length > 0 ? `server (sending ${this.queue.length} kept message${this.queue.length === 1 ? "" : "s"})` : "server";
      if (this.queue.length > 0) void this.flush();
      if (d.seq < this.since) {
        // The server was started again and counts from nothing: begin again from its start.
        this.since = 0;
        return;
      }
      const first = !this.contacted;
      this.contacted = true;
      this.since = d.seq;
      // On first contact skip the commands meant for earlier sessions: those the server took before this page opened
      // (by the server's own clock: its time now less how long this page has been open, with a second to spare).
      // A command sent after the page opened, before this first answer, is this page's and is carried out.
      const openedAt = d.now !== undefined ? d.now - (Date.now() - this.openedAt) - 1000 : Infinity;
      for (const m of d.messages) if (!(first && m.kind === "command" && !((m.serverAt ?? -Infinity) >= openedAt))) this.receive(m);
    } catch {
      this.failed();
    }
  }

  sendStatus(s: StationStatus): void {
    this.send({ kind: "status", status: s });
  }

  sendCommand(c: Command): void {
    this.send({ kind: "command", command: c });
  }

  /** Send an exercise record to the instructor station. A long record is thinned (every other frame) to stay small. */
  sendRecord(r: SessionRecord): void {
    let rec = r;
    while (JSON.stringify(rec).length > 900_000 && rec.frames.length > 20) rec = { ...rec, frames: rec.frames.filter((_, i) => i % 2 === 0) };
    this.send({ kind: "record", record: rec });
  }

  sendAccount(a: NewAccount): void {
    this.send({ kind: "account", account: a });
  }

  sendHistoryRequest(r: HistoryRequest): void {
    this.send({ kind: "historyRequest", request: r });
  }

  sendHistory(r: HistoryReply): void {
    this.send({ kind: "history", reply: r });
  }

  sendPicture(p: LivePicture): void {
    this.send({ kind: "picture", picture: p });
  }

  sendConfig(c: ClassConfig): void {
    this.send({ kind: "config", config: c });
  }
}
