import { describe, expect, it } from "vitest";
import { merge, parseDocument, read, sameSolve, writeNexus, writeTwisty } from "../src/index.js";
import type { Solve } from "../src/model.js";
import { fixedNow, fixture } from "./fixtures.js";

const opts = { now: fixedNow };
const cs = () => read(fixture("real/cstimer/2022-59-solves.txt"), opts).document;

describe("merge", () => {
  it("removes the same history exported from two apps", () => {
    // csTimer history, also imported into NexusTimer: dates move to ms precision and the
    // +2 is stored differently, but it is the same 59 solves.
    const original = cs();
    const viaNexus = read(
      writeNexus(original, { ...opts, newId: () => crypto.randomUUID() }).text,
      opts,
    ).document;
    viaNexus.sessions[0]?.solves.forEach((s) => {
      s.at += 437; // Nexus keeps milliseconds
    });
    const { document, report } = merge([original, viaNexus], opts);
    expect(() => parseDocument(document)).not.toThrow();
    expect(report).toEqual({
      sources: 2,
      sessions: 1,
      solves: 59,
      duplicates: 59,
      emptiedSessions: 1,
    });
    const solve = document.sessions[0]?.solves[0];
    expect((solve?.at ?? 0) % 1000).toBe(437); // most precise date wins
    expect(solve?.origins?.map((o) => o.source)).toEqual(["src-1", "src-2"]);
  });

  it("keeps everything when dedupe is off, with ids renumbered", () => {
    const { document, report } = merge([cs(), cs()], { ...opts, dedupe: false });
    expect(report).toMatchObject({ sessions: 2, solves: 118, duplicates: 0 });
    expect(document.sources.map((s) => s.id)).toEqual(["src-1", "src-2"]);
    expect(document.sessions.map((s) => [s.id, s.order])).toEqual([
      ["ses-1", 1],
      ["ses-2", 2],
    ]);
    expect(document.sessions[1]?.solves[0]?.origins?.[0]?.source).toBe("src-2");
    expect(document.sessions[1]?.origins?.[0]?.source).toBe("src-2");
  });

  it("never merges two solves from the same source", () => {
    const doc = cs();
    const { report } = merge([doc, doc], opts);
    expect(report.duplicates).toBe(59); // across the two copies only, not inside one
    const twice = merge([doc], opts);
    expect(twice.report.duplicates).toBe(0);
  });

  it("joins sessions from different apps and keeps empty sessions that were already empty", () => {
    const tw = read(fixture("synthetic/twisty/edge-cases.txt"), opts).document;
    const nx = read(fixture("synthetic/nexus/edge-cases.json"), opts).document;
    const empty = parseDocument({
      format: "cubesynk",
      version: 1,
      createdAt: "2026-12-12T20:00:00.000Z",
      sources: [{ id: "x", app: "cubesynk", readAt: "2026-12-12T20:00:00.000Z" }],
      sessions: [{ id: "e", name: "Empty", puzzle: "333", order: 1, solves: [] }],
    });
    const { document, report } = merge([tw, nx, empty], opts);
    // the Twisty and Nexus fixtures describe the same three 3x3 solves
    expect(report.duplicates).toBe(3);
    expect(document.sessions.map((s) => s.name)).toEqual([
      "3x3 · Normal",
      "3x3 · OH practice",
      "Pyraminx · Normal",
      "weird · Normal",
      "Main 3x3",
      "Pyra",
      "Cube 3",
      "Empty",
    ]);
    const kept = document.sessions[0]?.solves;
    expect(kept?.[1]?.comment).toBe("stackmat; +2 on the cross | +2");
    expect(document.sessions[4]?.solves).toHaveLength(1);
  });

  it("merges an empty list into an empty document", () => {
    expect(merge([], opts).document.sessions).toEqual([]);
    expect(merge([]).document.createdAt).toMatch(/^\d{4}-/);
  });
});

describe("sameSolve (ADR 0006)", () => {
  const base: Solve = {
    at: 10_000,
    time: 9000,
    penalty: "none",
    scramble: "R U",
    origins: [{ source: "a" }],
  };
  const other = (o: Partial<Solve>): Solve => ({ ...base, origins: [{ source: "b" }], ...o });

  it.each<[string, Partial<Solve>, boolean]>([
    ["identical from another source", {}, true],
    ["1.9 s later", { at: 11_900 }, true],
    ["2.1 s later", { at: 12_100 }, false],
    ["10 ms slower", { time: 9010 }, true],
    ["11 ms slower", { time: 9011 }, false],
    ["other penalty", { penalty: "plus2" }, false],
    ["scramble with other spacing and case", { scramble: "  r   u " }, true],
    ["other scramble", { scramble: "F" }, false],
    ["no scramble on one side", { scramble: undefined }, true],
    ["same source", { origins: [{ source: "a" }] }, false],
  ])("%s → %s", (_, change, expected) => {
    const b = other(change);
    if ("scramble" in change && change.scramble === undefined) delete b.scramble;
    expect(sameSolve(base, b)).toBe(expected);
  });
});

it("keeps phases and multi from the dropped copy when the kept one lacks them", () => {
  const mk = (source: string, extra: Partial<Solve>) =>
    parseDocument({
      format: "cubesynk",
      version: 1,
      createdAt: "2026-12-12T20:00:00.000Z",
      sources: [{ id: source, app: "unknown", readAt: "2026-12-12T20:00:00.000Z" }],
      sessions: [
        {
          id: "s",
          name: "x",
          puzzle: "333mbf",
          order: 1,
          solves: [{ at: 5000, time: 100, penalty: "none", origins: [{ source }], ...extra }],
        },
      ],
    });
  const { document } = merge(
    [mk("a", {}), mk("b", { scramble: "R", phases: [100], multi: { solved: 2, attempted: 2 } })],
    opts,
  );
  expect(document.sessions[0]?.solves[0]).toMatchObject({
    scramble: "R",
    phases: [100],
    multi: { solved: 2, attempted: 2 },
  });
  expect(writeTwisty(document, opts).report.lost).toContainEqual({
    what: "multi-blind cube counts",
    count: 1,
  });
});
