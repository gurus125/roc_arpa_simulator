/**
 * Voice messages on the simulated VHF (DNV-ST-0033 2.2.1.2 c and d: the instructor communicates with the learners and
 * follows their conversations). Push to talk: a short clip is recorded in the browser, sent through the same link as
 * the typed messages (to every station, so the instructor hears everything), and played where it arrives.
 *
 * Not a live radio: a clip is heard when it has been spoken, as on a simplex channel, up to MAX_VOICE_SEC long. The
 * exercise record notes each clip ("voice, 7 s"), not the sound. The browser allows the microphone only on a secure
 * page: the file on its own computer, localhost, or a classroom server address that the browser has been told to
 * treat as secure (install/windows/install-display.ps1 does this for the kiosk shortcut).
 */

/** Longest clip, seconds. This simulator's choice, to keep a clip a small message on the classroom link. */
export const MAX_VOICE_SEC = 30;
/** Largest clip accepted from the link, characters of base64 (about 30 s of compressed speech with room to spare). */
export const MAX_VOICE_CHARS = 1_000_000;

export interface VoiceClip {
  mime: string;
  /** The sound, base64. */
  audio: string;
  seconds: number;
}

/** Whether a clip that arrived is one to play: an audio type, base64, not too large, a sensible length. */
export function voiceClipOk(c: Partial<VoiceClip> | null | undefined): c is VoiceClip {
  return (
    !!c &&
    typeof c.mime === "string" && /^audio\/[a-z0-9.+-]+(;\s*codecs=[a-z0-9.,"' -]+)?$/i.test(c.mime) &&
    typeof c.audio === "string" && c.audio.length > 0 && c.audio.length <= MAX_VOICE_CHARS && /^[A-Za-z0-9+/=]+$/.test(c.audio) &&
    typeof c.seconds === "number" && Number.isFinite(c.seconds) && c.seconds > 0 && c.seconds <= MAX_VOICE_SEC + 1
  );
}

/** The line written in the radio log and the record for a clip: "[voice, 7 s]". */
export const voiceLabel = (seconds: number): string => `[voice, ${Math.max(1, Math.round(seconds))} s]`;

/** Why the microphone cannot be used here, or "" when it can. */
export function voiceUnavailableReason(): string {
  if (typeof window === "undefined") return "no browser";
  if (!window.isSecureContext) return "The browser allows the microphone only on a secure page. Open the simulator with the kiosk shortcut (install-display.ps1), on localhost, or as a file.";
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return "This browser cannot record from a microphone.";
  return "";
}

/** Push to talk: start() when the key goes down, stop() when it comes up (or after MAX_VOICE_SEC). */
export class PushToTalk {
  private rec: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private started = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private done: ((c: VoiceClip | null) => void) | null = null;
  /** The key is held: set by start(), cleared by stop(). The microphone may be granted after the key is let go. */
  private wanted = false;
  /** Waiting for the microphone: a second start() then does nothing. */
  private opening = false;

  constructor(private readonly onClip: (c: VoiceClip) => void, private readonly onError: (text: string) => void) {}

  get talking(): boolean {
    return this.rec !== null;
  }

  async start(): Promise<void> {
    this.wanted = true;
    if (this.rec || this.opening) return;
    const why = voiceUnavailableReason();
    if (why) {
      this.onError(why);
      return;
    }
    let stream: MediaStream;
    this.opening = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      this.onError("The microphone was not allowed or is not connected.");
      return;
    } finally {
      this.opening = false;
    }
    // The key was let go while the browser was asking for the microphone (the first time, it waits for the
    // trainee to allow it): nothing is recorded, and nothing is sent.
    if (!this.wanted) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const mime = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/webm", "audio/mp4"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
    const rec = mime ? new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 24000 }) : new MediaRecorder(stream);
    this.chunks = [];
    this.started = Date.now();
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) this.chunks.push(e.data);
    };
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const seconds = (Date.now() - this.started) / 1000;
      const type = rec.mimeType || mime || "audio/webm";
      const blob = new Blob(this.chunks, { type });
      this.rec = null;
      if (seconds < 0.4 || blob.size === 0) return; // a tap, not a message
      void blob.arrayBuffer().then((buf) => {
        const clip: VoiceClip = { mime: type, audio: toBase64(new Uint8Array(buf)), seconds: Math.min(seconds, MAX_VOICE_SEC) };
        if (voiceClipOk(clip)) this.onClip(clip);
        else this.onError("The message was too long or could not be recorded.");
      });
    };
    this.rec = rec;
    rec.start();
    this.timer = setTimeout(() => this.stop(), MAX_VOICE_SEC * 1000);
  }

  stop(): void {
    this.wanted = false;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    if (this.rec && this.rec.state !== "inactive") this.rec.stop();
  }
}

/** Clips heard here, newest kept, for the play keys of the radio log. */
export class ClipStore {
  private clips = new Map<string, string>();
  private n = 0;
  constructor(private readonly keep = 20) {}

  add(c: VoiceClip): string {
    const id = `v${++this.n}`;
    this.clips.set(id, `data:${c.mime};base64,${c.audio}`);
    while (this.clips.size > this.keep) this.clips.delete(this.clips.keys().next().value!);
    return id;
  }

  play(id: string): Promise<void> {
    const url = this.clips.get(id);
    if (!url || typeof Audio === "undefined") return Promise.resolve();
    return new Audio(url).play().catch(() => undefined);
  }

  has(id: string): boolean {
    return this.clips.has(id);
  }
}

function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
