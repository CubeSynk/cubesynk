import { describe, expect, it } from "vitest";
import { detect, read, UnknownFormatError } from "../src/detect.js";
import { readCsTimer } from "../src/readers/cstimer.js";
import { fixedNow, fixture } from "./fixtures.js";

describe("detect", () => {
  it.each([
    ["real/cstimer/recent-14-solves.txt", "cstimer"],
    ["synthetic/cstimer/edge-cases.json", "cstimer"],
    ["synthetic/twisty/edge-cases.txt", "twisty"],
    ["synthetic/nexus/edge-cases.json", "nexus"],
  ])("recognizes %s as %s", (file, format) => {
    expect(detect(fixture(file))).toBe(format);
  });

  it("recognizes a CubeSynk archive and a csTimer file with only properties", () => {
    expect(detect('{"format":"cubesynk","version":1}')).toBe("cubesynk");
    expect(detect('{"properties":{"sessionData":"{}"}}')).toBe("cstimer");
  });

  it.each([
    ["plain text", "hello"],
    ["broken JSON", "{ nope"],
    ["an unrelated object", '{"a":1}'],
    ["an unrelated list", "[1,2,3]"],
    ["an empty file", ""],
  ])("returns undefined for %s", (_, text) => {
    expect(detect(text)).toBeUndefined();
  });
});

describe("read", () => {
  it("dispatches to the right reader", () => {
    const r = read(fixture("synthetic/twisty/edge-cases.txt"), { now: fixedNow });
    expect(r.format).toBe("twisty");
    expect(r.report.app).toBe("twisty");
  });

  it("reads csTimer and NexusTimer files", () => {
    expect(read(fixture("real/cstimer/recent-14-solves.txt")).format).toBe("cstimer");
    expect(read(fixture("synthetic/nexus/edge-cases.json")).format).toBe("nexus");
  });

  it("reads a CubeSynk archive back as it was written", () => {
    const { document } = readCsTimer(fixture("real/cstimer/recent-14-solves.txt"), {
      now: fixedNow,
    });
    const again = read(`\uFEFF${JSON.stringify(document)}`, { fileName: "archive.cubesynk.json" });
    expect(again.format).toBe("cubesynk");
    expect(again.document).toEqual(document);
    expect(again.report).toMatchObject({
      app: "cubesynk",
      sessions: 1,
      solves: 14,
      fileName: "archive.cubesynk.json",
    });
    expect(read(JSON.stringify(document)).report.fileName).toBeUndefined();
  });

  it("explains what was expected when the format is unknown", () => {
    expect(() => read("hello", { fileName: "notes.txt" })).toThrow(UnknownFormatError);
    expect(() => read("hello", { fileName: "notes.txt" })).toThrow(
      /"notes.txt" is not a timer backup.*csTimer/,
    );
    expect(() => read("hello")).toThrow(/^This file is not/);
  });
});
