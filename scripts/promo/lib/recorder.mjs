// Records a page with the Chrome DevTools screencast (every frame acknowledged, each with the time it was drawn)
// and turns the frames into an H.264 video with ffmpeg, using the real frame times.
//
// Parts of the recording can be left out ("hidden"): while something is set up off camera, frames are dropped
// and the video's clock stands still, so a cut there is seamless. The screencast can move from one page to
// another (the display, the robot student's display, the instructor station) without a gap.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const now = () => Date.now() / 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export class Recorder {
  /** @param {{ dir: string, quality?: number, log?: (s: string) => void }} o */
  constructor(o) {
    this.dir = o.dir;
    this.quality = o.quality ?? 90;
    this.log = o.log ?? (() => {});
    fs.mkdirSync(this.dir, { recursive: true });
    for (const f of fs.readdirSync(this.dir)) if (/^f_\d+\.jpg$/.test(f)) fs.unlinkSync(path.join(this.dir, f));
    this.frames = [];
    this.hidden = [];
    this.marks = [];
    this.pending = new Set();
    this.sessions = new Map();
    this.current = null;
    this.page = null;
    this.n = 0;
    this.t0 = null;
    this.tEnd = null;
    this.last = null;
    this.framesSinceAttach = 0;
  }

  /** Is this moment (seconds since 1970) inside a hidden part? */
  isHidden(t) {
    return this.hidden.some((h) => t >= h.s && (h.e === null || t <= h.e));
  }

  async session(page) {
    let s = this.sessions.get(page);
    if (s) return s;
    s = await page.context().newCDPSession(page);
    s.on("Page.screencastFrame", (f) => this.onFrame(s, f));
    this.sessions.set(page, s);
    return s;
  }

  onFrame(s, f) {
    s.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    if (s !== this.current || this.tEnd !== null) return;
    const t = f.metadata.timestamp;
    this.framesSinceAttach++;
    if (this.t0 === null) this.t0 = t;
    if (t < this.t0 || this.isHidden(t)) return;
    const buf = Buffer.from(f.data, "base64");
    const file = path.join(this.dir, `f_${String(++this.n).padStart(6, "0")}.jpg`);
    this.frames.push({ t, file });
    if (!this.last || t >= this.last.t) this.last = { t, buf };
    const w = fs.promises.writeFile(file, buf).finally(() => this.pending.delete(w));
    this.pending.add(w);
  }

  /** Record this page from now on (the screencast of the page recorded before stops). */
  async attach(page) {
    const s = await this.session(page);
    if (this.current && this.current !== s) await this.current.send("Page.stopScreencast").catch(() => {});
    this.current = s;
    this.page = page;
    this.framesSinceAttach = 0;
    await page.bringToFront().catch(() => {});
    await s.send("Page.startScreencast", { format: "jpeg", quality: this.quality, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  }

  /** Wait until the page now recorded has sent a frame (or the time is up). */
  async firstFrame(ms = 1500) {
    const t = Date.now();
    while (this.framesSinceAttach === 0 && Date.now() - t < ms) await sleep(20);
  }

  hide() {
    if (this.hidden.length && this.hidden[this.hidden.length - 1].e === null) return;
    this.hidden.push({ s: now(), e: null });
  }

  show() {
    const h = this.hidden[this.hidden.length - 1];
    if (h && h.e === null) h.e = now();
  }

  /** Seconds of video recorded so far (the hidden parts left out). */
  time(t = now()) {
    if (this.t0 === null) return 0;
    let hid = 0;
    for (const h of this.hidden) hid += Math.max(0, Math.min(h.e ?? Infinity, t) - Math.max(h.s, this.t0));
    return t - this.t0 - hid;
  }

  mark(label) {
    const m = { label, t: this.time() };
    this.marks.push(m);
    this.log(`  [${m.t.toFixed(2)} s] ${label}`);
    return m.t;
  }

  /** The last frame kept, as a data URL (for a cross-fade from exactly what was last on the screen). */
  lastFrameUrl() {
    return this.last ? `data:image/jpeg;base64,${this.last.buf.toString("base64")}` : null;
  }

  async stop() {
    this.tEnd = now();
    if (this.current) await this.current.send("Page.stopScreencast").catch(() => {});
    await Promise.all([...this.pending]);
    for (const s of this.sessions.values()) await s.detach().catch(() => {});
  }

  /** Write the ffmpeg concat list: every kept frame for as long as it was on the screen. */
  writeList(file) {
    const kept = this.frames.filter((f) => !this.isHidden(f.t)).sort((a, b) => a.t - b.t);
    if (kept.length === 0) throw new Error("no frames were recorded");
    const out = kept.map((f) => ({ file: f.file, o: this.time(f.t) }));
    const end = this.time(this.tEnd ?? now());
    const lines = ["ffconcat version 1.0"];
    for (let i = 0; i < out.length; i++) {
      const next = i + 1 < out.length ? out[i + 1].o : end;
      const d = Math.max(0.001, next - out[i].o);
      lines.push(`file '${path.basename(out[i].file)}'`, `duration ${d.toFixed(6)}`);
    }
    lines.push(`file '${path.basename(out[out.length - 1].file)}'`);
    fs.writeFileSync(file, lines.join("\n") + "\n");
    const gaps = out.slice(1).map((f, i) => f.o - out[i].o);
    return { frames: out.length, seconds: end, longestGap: Math.max(0, ...gaps) };
  }
}

/** Run a program and return its output; throws with the output when it fails. */
export function run(cmd, args, { cwd, quiet = true } = {}) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    p.stdout.on("data", (d) => { out += d; if (!quiet) process.stdout.write(d); });
    p.stderr.on("data", (d) => { out += d; if (!quiet) process.stderr.write(d); });
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve(out) : reject(new Error(`${cmd} ${args.join(" ")} failed (${code}):\n${out.slice(-3000)}`))));
  });
}

/** Frames to MP4: 1920x1080, H.264, constant 30 fps, yuv420p, fast start, no sound. */
export async function encode(listFile, outFile, { fps = 30, crf = 18, preset = "slow" } = {}) {
  await run("ffmpeg", [
    "-hide_banner", "-y", "-f", "concat", "-safe", "0", "-i", path.basename(listFile),
    "-vf", `fps=${fps},scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p`,
    "-c:v", "libx264", "-preset", preset, "-crf", String(crf), "-profile:v", "high", "-level", "4.1",
    "-movflags", "+faststart", "-an", path.resolve(outFile),
  ], { cwd: path.dirname(listFile) });
}

/** One frame of the video as a PNG, at a time in seconds. */
export async function grab(video, t, outFile, width = 1920) {
  await run("ffmpeg", ["-hide_banner", "-y", "-ss", t.toFixed(3), "-i", video, "-frames:v", "1", "-vf", `scale=${width}:-2:flags=lanczos`, outFile]);
}

/** Duration, size, frame rate and codec of a video, from ffprobe. */
export async function probe(video) {
  const out = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration,size:stream=codec_name,codec_type,width,height,r_frame_rate,avg_frame_rate,pix_fmt,nb_frames", "-of", "json", video]);
  return JSON.parse(out);
}
