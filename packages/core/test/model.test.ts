import { describe, expect, it } from "vitest";
import {
  type CubeSynkDocument,
  FormatError,
  isPuzzleId,
  PUZZLE_NAMES,
  PUZZLES,
  parseDocument,
  result,
} from "../src/index.js";

function doc(overrides: Partial<CubeSynkDocument> = {}): unknown {
  return {
    format: "cubesynk",
    version: 1,
    createdAt: "2026-12-12T20:00:00.000Z",
    sources: [{ id: "src-1", app: "cstimer", readAt: "2026-12-12T19:59:58.000Z" }],
    sessions: [
      {
        id: "ses-1",
        name: "3x3 main",
        puzzle: "333",
        order: 1,
        origins: [{ source: "src-1", ref: "session1", ext: { cstimer: { opt: {} } } }],
        solves: [
          { at: 1765569600000, time: 10423, penalty: "none", origins: [{ source: "src-1" }] },
          { at: 1765569660000, time: 12011, penalty: "plus2", phases: [4210, 5001, 2800] },
          { at: 1765569720000, time: 0, penalty: "dnf" },
        ],
      },
    ],
    ...overrides,
  };
}

describe("parseDocument", () => {
  it("accepts a valid document", () => {
    const parsed = parseDocument(doc());
    expect(parsed.sessions[0]?.solves).toHaveLength(3);
  });

  it("rejects an unknown version", () => {
    expect(() => parseDocument({ ...(doc() as object), version: 2 })).toThrow(FormatError);
  });

  it("reports the path of each problem", () => {
    const bad = doc() as { sessions: { solves: { time: number }[] }[] };
    const first = bad.sessions[0]?.solves[0];
    if (first) first.time = -1;
    try {
      parseDocument(bad);
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(FormatError);
      expect((e as FormatError).issues.join("\n")).toContain("sessions.0.solves.0.time");
    }
  });

  it("rejects duplicate session ids", () => {
    const d = doc() as { sessions: unknown[] };
    d.sessions.push({ ...(d.sessions[0] as object), order: 2 });
    expect(() => parseDocument(d)).toThrow(/session ids must be unique/);
  });

  it("rejects duplicate source ids", () => {
    const d = doc() as { sources: unknown[] };
    d.sources.push(d.sources[0]);
    expect(() => parseDocument(d)).toThrow(/source ids must be unique/);
  });

  it("rejects origins that point to a missing source", () => {
    const d = doc({
      sources: [{ id: "other", app: "twisty", readAt: "2026-12-12T19:59:58.000Z" }],
    });
    expect(() => parseDocument(d)).toThrow(/every origin must point/);
  });

  it("rejects a multi-blind result with more solved than attempted", () => {
    const d = doc() as { sessions: { solves: Record<string, unknown>[] }[] };
    const s = d.sessions[0]?.solves[0];
    if (s) s.multi = { solved: 5, attempted: 4 };
    expect(() => parseDocument(d)).toThrow(FormatError);
  });

  it("gives a message without a path for document-level problems", () => {
    try {
      parseDocument("not an object");
      expect.unreachable();
    } catch (e) {
      expect((e as FormatError).issues.length).toBeGreaterThan(0);
    }
  });
});

describe("result", () => {
  it("adds two seconds for +2 and returns DNF for dnf", () => {
    expect(result({ time: 9400, penalty: "none" })).toBe(9400);
    expect(result({ time: 9400, penalty: "plus2" })).toBe(11400);
    expect(result({ time: 9400, penalty: "dnf" })).toBe("DNF");
  });
});

describe("puzzles", () => {
  it("names every puzzle id", () => {
    for (const id of PUZZLES) expect(PUZZLE_NAMES[id]).toBeTruthy();
    expect(isPuzzleId("333oh")).toBe(true);
    expect(isPuzzleId("333oh ")).toBe(false);
  });
});
