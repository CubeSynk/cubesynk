import { describe, expect, it } from "vitest";
import { parseDocument, result } from "../src/index.js";
import { puzzleFromScrType, readCsTimer } from "../src/readers/cstimer.js";
import { fixedNow, fixture } from "./fixtures.js";

describe("readCsTimer on real exports", () => {
  it("reads the recent export: one 3x3 session, 14 solves, empty sessions skipped", () => {
    const { document, report } = readCsTimer(fixture("real/cstimer/recent-14-solves.txt"), {
      fileName: "cstimer_20261212_194555.txt",
      now: fixedNow,
    });
    expect(() => parseDocument(document)).not.toThrow();
    expect(document.sessions).toHaveLength(1);
    const s = document.sessions[0];
    expect(s?.name).toBe("1");
    expect(s?.puzzle).toBe("333");
    expect(s?.solves).toHaveLength(14);
    expect(s?.solves[0]).toMatchObject({ at: 1797111031000, time: 47040, penalty: "none" });
    expect(report).toMatchObject({ app: "cstimer", sessions: 1, solves: 14 });
    expect(report.skipped).toEqual([{ reason: "empty csTimer session", count: 14 }]);
    expect(document.sources[0]).toMatchObject({ app: "cstimer", solveCount: 14 });
  });

  it.each([
    ["real/cstimer/2022-59-solves.txt", 59],
    ["real/cstimer/recent-14-solves.txt", 14],
  ])("agrees with the mean csTimer stored for %s", (file, count) => {
    const text = fixture(file);
    const { document } = readCsTimer(text, { now: fixedNow });
    const solves = document.sessions[0]?.solves ?? [];
    expect(solves).toHaveLength(count);
    // csTimer computes its stats on times truncated to hundredths of a second.
    const mean =
      solves.reduce((sum, s) => sum + Math.floor((result(s) as number) / 10) * 10, 0) /
      solves.length;
    const stored = JSON.parse(JSON.parse(text).properties.sessionData)["1"].stat;
    expect(stored[0]).toBe(count);
    expect(mean).toBeCloseTo(stored[2], 6);
  });
});
describe("readCsTimer edge cases", () => {
  const { document, report } = readCsTimer(fixture("synthetic/cstimer/edge-cases.json"), {
    now: fixedNow,
  });
  const byName = (name: string) => document.sessions.find((s) => s.name === name);

  it("produces a valid document", () => {
    expect(() => parseDocument(document)).not.toThrow();
  });

  it("maps penalties and keeps the raw time", () => {
    const solves = byName("3x3 main")?.solves ?? [];
    expect(solves.map((s) => s.penalty)).toEqual(["none", "plus2", "dnf", "none"]);
    expect(solves[1]?.time).toBe(12011);
    expect(result(solves[1] ?? { time: 0, penalty: "none" })).toBe(14011);
  });

  it("turns cumulative reversed phases into per-phase durations", () => {
    expect(byName("3x3 main")?.solves[1]?.phases).toEqual([4210, 5001, 2800]);
  });

  it("keeps the smart-cube reconstruction and session options under ext.cstimer", () => {
    const s = byName("3x3 main");
    expect(s?.solves[1]?.origins?.[0]?.ext).toEqual({
      cstimer: { extra: ["R@120 U@340", "333", 52] },
    });
    expect(s?.origins?.[0]?.ext?.cstimer).toMatchObject({ meta: { opt: { phases: 3 } } });
  });

  it("reads sessions stored as a JSON string and maps the puzzle", () => {
    expect(byName("2x2")).toMatchObject({ puzzle: "222" });
    expect(byName("2x2")?.solves).toHaveLength(1);
  });

  it("skips malformed solves and counts them", () => {
    expect(byName("4x4")?.solves).toHaveLength(1);
    expect(report.skipped).toEqual(
      expect.arrayContaining([
        {
          reason: "csTimer solve that is not a list of [times, scramble, comment, date]",
          count: 1,
        },
        { reason: "csTimer solve with an invalid time or penalty", count: 1 },
        { reason: "empty csTimer session", count: 1 },
      ]),
    );
  });

  it("names sessions without metadata and orders sessions by rank", () => {
    expect(document.sessions.map((s) => s.name)).toEqual(["3x3 main", "2x2", "4x4", "Session 7"]);
    expect(document.sessions.map((s) => s.order)).toEqual([1, 2, 3, 4]);
  });

  it("leaves out an empty scramble", () => {
    expect(byName("Session 7")?.solves[0]?.scramble).toBeUndefined();
  });
});

describe("readCsTimer errors and fallbacks", () => {
  it("rejects text that is not JSON", () => {
    expect(() => readCsTimer("not json")).toThrow(/not valid JSON/);
  });

  it("rejects JSON that is not an object", () => {
    expect(() => readCsTimer("[1,2]")).toThrow(/does not contain a csTimer export/);
  });

  it("warns when there is no sessionData", () => {
    const { document, report } = readCsTimer(
      JSON.stringify({ session1: [[[0, 1000], "R", "", 1]] }),
      { sourceId: "a" },
    );
    expect(document.sessions[0]?.id).toBe("a-session1");
    expect(report.warnings).toContain("The file has no session names; default names were used.");
  });

  it("marks unknown puzzle types as other and warns", () => {
    const text = JSON.stringify({
      session1: [[[0, 1000], "R", "", 1]],
      properties: { sessionData: JSON.stringify({ 1: { name: "x", opt: { scrType: "weird" } } }) },
    });
    const { document, report } = readCsTimer(text);
    expect(document.sessions[0]?.puzzle).toBe("other");
    expect(report.warnings[0]).toMatch(/"weird" is not known/);
  });

  it("skips a session whose value cannot be read", () => {
    const { report } = readCsTimer(JSON.stringify({ session1: "{oops", session2: 5 }));
    expect(report.skipped).toEqual([
      { reason: "csTimer session that could not be read", count: 2 },
    ]);
  });

  it("skips solves without a date and leaves out phases that are out of order", () => {
    const text = JSON.stringify({
      session1: [
        [[0, 1000], "R", "", "yesterday"],
        [[0, 1000, 900, 950], "R", "", 5],
      ],
    });
    const { document, report } = readCsTimer(text);
    expect(document.sessions[0]?.solves).toHaveLength(1);
    expect(document.sessions[0]?.solves[0]?.phases).toBeUndefined();
    expect(report.skipped[0]?.reason).toBe("csTimer solve without a valid date");
    expect(report.warnings.join()).toMatch(/phase times were not in order/);
  });
});

describe("puzzleFromScrType", () => {
  it("maps WCA types, 3x3 training types and the default", () => {
    expect(puzzleFromScrType("pyrso")).toBe("pyram");
    expect(puzzleFromScrType("zbll")).toBe("333");
    expect(puzzleFromScrType(undefined)).toBe("333");
    expect(puzzleFromScrType("")).toBe("333");
    expect(puzzleFromScrType("nope")).toBeUndefined();
  });
});
