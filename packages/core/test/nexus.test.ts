import { describe, expect, it } from "vitest";
import { parseDocument, result } from "../src/index.js";
import { looksLikeNexus, readNexus } from "../src/readers/nexus.js";
import { fixedNow, fixture } from "./fixtures.js";

describe("readNexus", () => {
  const text = fixture("synthetic/nexus/edge-cases.json");
  const { document, report } = readNexus(text, { fileName: "nexus-backup.json", now: fixedNow });
  const byName = (name: string) => document.sessions.find((s) => s.name === name);

  it("produces a valid document with one session per cube that has solves", () => {
    expect(() => parseDocument(document)).not.toThrow();
    expect(document.sessions.map((s) => [s.name, s.puzzle])).toEqual([
      ["Main 3x3", "333"],
      ["Pyra", "pyram"],
      ["Cube 3", "other"],
    ]);
    expect(report).toMatchObject({ app: "nexus", fileName: "nexus-backup.json", solves: 6 });
  });

  it("removes the +2 NexusTimer adds to the time, keeps DNF and uses the end time", () => {
    const solves = byName("Main 3x3")?.solves ?? [];
    expect(solves.map((s) => [s.at, s.time, s.penalty])).toEqual([
      [1765569600000, 10423, "none"],
      [1765569660000, 12011, "plus2"],
      [1765569720000, 30000, "dnf"],
      [1765569900000, 10000, "none"],
    ]);
    expect(result(solves[1] ?? { time: 0, penalty: "none" })).toBe(14011);
  });

  it("keeps NexusTimer-only fields under ext.nexus", () => {
    const main = byName("Main 3x3");
    expect(main?.origins?.[0]).toMatchObject({
      ref: "cube-a",
      ext: { nexus: { category: "3x3", favorite: true } },
    });
    expect(main?.solves[0]?.origins?.[0]?.ext?.nexus).toMatchObject({ id: "s1", list: "all" });
  });

  it("skips deleted, duplicate and broken solves, and empty cubes", () => {
    expect(report.skipped).toEqual(
      expect.arrayContaining([
        { reason: "NexusTimer solve marked as deleted", count: 1 },
        { reason: "NexusTimer solve listed twice in the same cube", count: 1 },
        { reason: "NexusTimer solve that is not an object", count: 1 },
        { reason: "NexusTimer solve with an invalid time or date", count: 1 },
        { reason: 'NexusTimer "session" list that is not a list', count: 1 },
        { reason: "empty NexusTimer cube", count: 1 },
      ]),
    );
    expect(report.warnings[0]).toMatch(/"Gear cube" is not known/);
  });

  it("detects the shape of a NexusTimer backup", () => {
    expect(looksLikeNexus(JSON.parse(text))).toBe(true);
    expect(looksLikeNexus([])).toBe(false);
    expect(looksLikeNexus({ session1: [] })).toBe(false);
  });

  it("rejects invalid JSON and non-list JSON", () => {
    expect(() => readNexus("{")).toThrow(/not valid JSON/);
    expect(() => readNexus("{}")).toThrow(/list of cubes/);
  });

  it("skips cubes without solves and +2 solves under two seconds", () => {
    const { document: d, report: r } = readNexus(
      JSON.stringify([
        { category: "3x3" },
        { category: "3x3", solves: { all: [{ endTime: 5, time: 1500, plus2: true }] } },
      ]),
    );
    expect(d.sessions).toEqual([]);
    expect(r.skipped).toEqual(
      expect.arrayContaining([
        { reason: "NexusTimer cube without solves", count: 1 },
        { reason: "NexusTimer +2 solve shorter than two seconds", count: 1 },
      ]),
    );
  });
});
