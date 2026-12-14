import { WhistleSignal } from "../core/signals";

/**
 * Sounds a whistle signal with the browser's Web Audio. Browsers allow sound only after the
 * user has clicked on the page; the signal keys are clicks, so that is always the case here.
 * A whistle key of the ship control unit sounds for as long as it is held (startBlast, stopBlast);
 * by then the trainee has clicked on the page to log in and start the exercise.
 */
let ctx: AudioContext | null = null;
let busyUntil = 0;

function audio(): AudioContext | null {
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx ??= new Ctor();
  if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
  return ctx;
}

export function soundWhistle(signal: WhistleSignal, frequencyHz: number): boolean {
  try {
    const c = audio();
    if (!c) return false;
    if (c.currentTime < busyUntil) return false; // one signal at a time
    let t = c.currentTime + 0.05;
    for (const len of signal.blasts) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      // A sawtooth has strong harmonics, so a low whistle is still heard on small speakers.
      osc.type = "sawtooth";
      osc.frequency.value = frequencyHz;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.25, t + 0.08);
      gain.gain.setValueAtTime(0.25, t + len - 0.1);
      gain.gain.linearRampToValueAtTime(0, t + len);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      osc.stop(t + len + 0.02);
      t += len + signal.gap;
    }
    busyUntil = t - signal.gap;
    return true;
  } catch {
    return false;
  }
}

let held: { osc: OscillatorNode; gain: GainNode } | null = null;

/** Start a blast that goes on until stopBlast: a whistle key held down. False if this browser cannot play sound. */
export function startBlast(frequencyHz: number): boolean {
  if (held) return true;
  try {
    const c = audio();
    if (!c) return false;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = frequencyHz;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.25, t + 0.08);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    held = { osc, gain };
    return true;
  } catch {
    return false;
  }
}

/** End the blast started by startBlast (the key let go). */
export function stopBlast(): void {
  const h = held;
  held = null;
  if (!h || !ctx) return;
  try {
    const t = ctx.currentTime;
    h.gain.gain.cancelScheduledValues(t);
    h.gain.gain.setValueAtTime(h.gain.gain.value, t);
    h.gain.gain.linearRampToValueAtTime(0, t + 0.08);
    h.osc.stop(t + 0.1);
  } catch {
    // already stopped
  }
}

/** Whether a held blast is sounding now. */
export const blastSounding = (): boolean => held !== null;
