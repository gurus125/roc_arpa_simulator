import { describe, expect, it } from "vitest";
import { MAX_VOICE_CHARS, MAX_VOICE_SEC, voiceClipOk, voiceLabel } from "../src/ui/voice";

describe("voice messages on the simulated VHF", () => {
  const good = { mime: "audio/webm;codecs=opus", audio: "GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibQ==", seconds: 7.4 };
  it("accepts a sound clip of a sensible size and length", () => {
    expect(voiceClipOk(good)).toBe(true);
    expect(voiceClipOk({ ...good, mime: "audio/ogg" })).toBe(true);
    expect(voiceClipOk({ ...good, seconds: MAX_VOICE_SEC })).toBe(true);
  });
  it("refuses anything that is not a sound clip, or too long, or too large", () => {
    expect(voiceClipOk(null)).toBe(false);
    expect(voiceClipOk({ ...good, mime: "text/html" })).toBe(false);
    expect(voiceClipOk({ ...good, mime: "audio/webm<script>" })).toBe(false);
    expect(voiceClipOk({ ...good, audio: "not base64!" })).toBe(false);
    expect(voiceClipOk({ ...good, audio: "A".repeat(MAX_VOICE_CHARS + 1) })).toBe(false);
    expect(voiceClipOk({ ...good, seconds: 0 })).toBe(false);
    expect(voiceClipOk({ ...good, seconds: MAX_VOICE_SEC + 5 })).toBe(false);
  });
  it("writes a clip in the radio log and the record by its length", () => {
    expect(voiceLabel(7.4)).toBe("[voice, 7 s]");
    expect(voiceLabel(0.2)).toBe("[voice, 1 s]");
  });
});
