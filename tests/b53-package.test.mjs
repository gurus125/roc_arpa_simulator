import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { zip } from "../scripts/zip.mjs";

const hasPython = (() => {
  try {
    execFileSync("python3", ["--version"]);
    return true;
  } catch {
    return false;
  }
})();

describe("the release zip", () => {
  it.skipIf(!hasPython)("is read back whole by an independent reader (Python's zipfile, which checks every CRC)", () => {
    const dir = mkdtempSync(join(tmpdir(), "radar-zip-"));
    try {
      const big = Buffer.from("radar ".repeat(50000));
      const file = join(dir, "t.zip");
      writeFileSync(file, zip([
        { path: "r/a.txt", data: Buffer.from("hello\n") },
        { path: "r/sub/ü.md", data: Buffer.from("non-ASCII name\n") },
        { path: "r/big.txt", data: big },
        { path: "r/empty", data: Buffer.alloc(0) },
      ]));
      const out = execFileSync("python3", ["-I", "-c", [
        "import sys, zipfile, hashlib",
        "z = zipfile.ZipFile(sys.argv[1])",
        "assert z.testzip() is None",
        "for i in z.infolist(): print(i.filename, i.file_size, hashlib.sha256(z.read(i)).hexdigest()[:12])",
      ].join("\n"), file]).toString().trim().split("\n");
      expect(out).toEqual([
        "r/a.txt 6 5891b5b522d5",
        "r/sub/ü.md 15 " + execFileSync("python3", ["-I", "-c", "import hashlib;print(hashlib.sha256(b'non-ASCII name\\n').hexdigest()[:12])"]).toString().trim(),
        `r/big.txt ${big.length} ` + execFileSync("python3", ["-I", "-c", "import hashlib;print(hashlib.sha256(b'radar '*50000).hexdigest()[:12])"]).toString().trim(),
        "r/empty 0 e3b0c44298fc",
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
