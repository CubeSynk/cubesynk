import { describe, expect, it } from "vitest";
import { parseDelimited } from "../src/csv.js";
import { parseDocument, result } from "../src/index.js";
import { isTwistyHeader, readTwisty } from "../src/readers/twisty.js";
import { fixedNow, fixture } from "./fixtures.js";

describe("readTwisty", () => {
  const { document, report } = readTwisty(fixture("synthetic/twisty/edge-cases.txt"), {
    fileName: "Backup_2026-12-10.txt",
    now: fixedNow,
  });
  const byName = (name: string) => document.sessions.find((s) => s.name === name);

  it("produces a valid document with one session per puzzle and category", () => {
    expect(() => parseDocument(document)).not.toThrow();
    expect(document.sessions.map((s) => s.name)).toEqual([
      "3x3 · Normal",
      "3x3 · OH practice",
      "Pyraminx · Normal",
      "weird · Normal",
    ]);
    expect(byName("3x3 · OH practice")).toMatchObject({ puzzle: "333", variant: "OH practice" });
  });

  it("removes the +2 Twisty adds to the time and keeps DNF times", () => {
    const solves = byName("3x3 · Normal")?.solves ?? [];
    expect(solves.map((s) => [s.time, s.penalty])).toEqual([
      [10423, "none"],
      [12011, "plus2"],
      [30000, "dnf"],
    ]);
    expect(result(solves[1] ?? { time: 0, penalty: "none" })).toBe(14011);
  });

  it("keeps quotes, semicolons and line breaks inside fields", () => {
    const solves = byName("3x3 · Normal")?.solves ?? [];
    expect(solves[1]?.comment).toBe("stackmat; +2 on the cross");
    expect(solves[2]?.comment).toBe("line one\nline two");
    expect(byName("Pyraminx · Normal")?.solves[0]?.comment).toBe('said "wow"');
  });

  it("skips bad rows, counts them and warns about unknown puzzles", () => {
    expect(report.skipped).toEqual(
      expect.arrayContaining([
        { reason: "Twisty Timer row with an invalid time, date or penalty", count: 1 },
        { reason: "Twisty Timer +2 solve shorter than two seconds", count: 1 },
        { reason: "Twisty Timer row without 7 fields", count: 1 },
      ]),
    );
    expect(byName("weird · Normal")?.puzzle).toBe("other");
    expect(report.warnings[0]).toMatch(/"weird" is not known/);
    expect(report).toMatchObject({ app: "twisty", fileName: "Backup_2026-12-10.txt", solves: 6 });
  });

  it("rejects a file without the header", () => {
    expect(() => readTwisty('"333";"Normal";"1";"1";"";"0";""')).toThrow(/backup header/);
  });

  it("reads a header-only file as empty and warns for multi-blind", () => {
    expect(readTwisty(TWISTY).document.sessions).toEqual([]);
    const mbld = readTwisty(`${TWISTY}\n"333mbld";"";"1";"1";"";"0";""`);
    expect(mbld.document.sessions[0]).toMatchObject({ name: "3x3 multi-blind", puzzle: "333mbf" });
    expect(mbld.report.warnings[0]).toMatch(/multi-blind/);
  });
});

const TWISTY = "Puzzle,Category,Time(millis),Date(millis),Scramble,Penalty,Comment";

describe("isTwistyHeader", () => {
  it("accepts the plain and the quoted header, with a BOM", () => {
    expect(isTwistyHeader(TWISTY)).toBe(true);
    expect(isTwistyHeader(`\uFEFF"${TWISTY.split(",").join('","')}"`)).toBe(true);
    expect(isTwistyHeader("Puzzle,Category")).toBe(false);
  });
});

describe("parseDelimited", () => {
  it("handles CRLF, CR, a trailing field without newline and empty lines", () => {
    expect(parseDelimited('a;"b"\r\n\nc;d\re;f', ";")).toEqual([
      ["a", "b"],
      ["c", "d"],
      ["e", "f"],
    ]);
  });
});
