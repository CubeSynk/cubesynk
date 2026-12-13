import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { type CubeSynkDocument, parseDocument, read, type Solve } from "../src/index.js";
import { writeCsTimer } from "../src/writers/cstimer.js";
import { writeCubeSynk } from "../src/writers/cubesynk.js";
import { writeNexus } from "../src/writers/nexus.js";
import { writeTwisty } from "../src/writers/twisty.js";
import { fixedNow, fixture } from "./fixtures.js";

let n = 0;
const opts = { now: fixedNow, newId: () => `id-${++n}` };

/** What every target keeps: the fields compared in round trips. */
const core = (doc: CubeSynkDocument) =>
  [...doc.sessions]
    .sort((a, b) => a.order - b.order)
    .map((s) => ({
      name: s.name,
      puzzle: s.puzzle,
      solves: s.solves.map((x) => ({
        at: x.at,
        time: x.time,
        penalty: x.penalty,
        scramble: x.scramble,
        comment: x.comment,
      })),
    }));

describe("round trips on fixtures (app → CubeSynk → app → CubeSynk)", () => {
  it("csTimer keeps sessions, solves, phases and reconstructions", () => {
    for (const file of [
      "real/cstimer/recent-14-solves.txt",
      "real/cstimer/2022-59-solves.txt",
      "synthetic/cstimer/edge-cases.json",
    ]) {
      const first = read(fixture(file), opts).document;
      const out = writeCsTimer(first, opts);
      const again = read(out.text, opts);
      expect(again.format).toBe("cstimer");
      expect(core(again.document)).toEqual(core(first));
      expect(
        again.document.sessions.map((s) => s.solves.map((x) => [x.phases, x.origins?.[0]?.ext])),
      ).toEqual(first.sessions.map((s) => s.solves.map((x) => [x.phases, x.origins?.[0]?.ext])));
      expect(out.report.lost).toEqual([]);
    }
  });

  it("csTimer keeps a training scramble type and drops cached stats", () => {
    const first = read(fixture("real/cstimer/recent-14-solves.txt"), opts).document;
    const meta = JSON.parse(JSON.parse(writeCsTimer(first, opts).text).properties.sessionData);
    expect(meta["1"]).toEqual({ name: "1", opt: { scrType: "333" }, rank: 1 });
  });

  it("Twisty Timer keeps sessions and solves", () => {
    const first = read(fixture("synthetic/twisty/edge-cases.txt"), opts).document;
    const out = writeTwisty(first, opts);
    const again = read(out.text, opts).document;
    expect(core(again)).toEqual(core(first));
    expect(again.sessions.map((s) => s.variant)).toEqual(first.sessions.map((s) => s.variant));
    // the unknown puzzle "weird" goes back under its own code
    expect(out.report.lost).toEqual([]);
  });

  it("NexusTimer keeps cubes, ids and extras", () => {
    const first = read(fixture("synthetic/nexus/edge-cases.json"), opts).document;
    const out = writeNexus(first, opts);
    const again = read(out.text, opts).document;
    expect(core(again)).toEqual(core(first));
    // defaults NexusTimer expects (bookmark, rating) are added; everything read is kept
    again.sessions[0]?.solves.forEach((s, i) => {
      expect(s.origins?.[0]?.ext).toMatchObject(
        first.sessions[0]?.solves[i]?.origins?.[0]?.ext ?? {},
      );
    });
    expect(out.report.lost).toEqual([]);
    expect(JSON.parse(out.text)[2].category).toBe("Gear cube");
  });

  it("CubeSynk is lossless and stamps schema and generator", () => {
    const first = read(fixture("synthetic/cstimer/edge-cases.json"), opts).document;
    const out = writeCubeSynk(first, { ...opts, generator: { name: "test", version: "1" } });
    const parsed = JSON.parse(out.text);
    expect(parsed.$schema).toMatch(/schema\/v1\.json$/);
    expect(parsed.generator).toEqual({ name: "test", version: "1" });
    expect(out.fileName).toBe("cubesynk_20261212_200000.cubesynk.json");
    const { $schema, generator, ...rest } = parseDocument(parsed);
    expect(rest).toEqual(first);
    expect(JSON.parse(writeCubeSynk(parseDocument(parsed), opts).text).generator).toEqual(
      generator,
    );
    expect($schema).toBeDefined();
  });
});

describe("cross-app conversion reports what changes", () => {
  const csDoc = read(fixture("synthetic/cstimer/edge-cases.json"), opts).document;

  it("csTimer → Twisty loses phases and folds +2 into the time", () => {
    const out = writeTwisty(csDoc, opts);
    expect(out.report.lost).toContainEqual({ what: "phase times", count: 1 });
    expect(out.report.adjusted).toContainEqual({
      what: "+2 added into the time, as Twisty Timer stores it",
      count: 1,
    });
    expect(out.fileName).toBe("twisty_backup_20261212_200000.txt");
  });

  it("Twisty → csTimer rounds dates to the second and maps puzzles", () => {
    const tw = read(fixture("synthetic/twisty/edge-cases.txt"), opts).document;
    const withMs = {
      ...tw,
      sessions: tw.sessions.map((s, i) =>
        i === 0 ? { ...s, solves: s.solves.map((x) => ({ ...x, at: x.at + 1 })) } : s,
      ),
    };
    const out = writeCsTimer(withMs, opts);
    expect(out.report.adjusted).toContainEqual({ what: "dates rounded to the second", count: 3 });
    expect(out.report.lost).toContainEqual({
      what: 'puzzle of "Other" sessions (csTimer shows them as 3x3)',
      count: 1,
    });
    const meta = JSON.parse(JSON.parse(out.text).properties.sessionData);
    expect(meta["3"].opt.scrType).toBe("pyrso");
  });

  it("csTimer → NexusTimer writes start times, cube ids and new ids", () => {
    const cubes = JSON.parse(writeNexus(csDoc, opts).text);
    const solve = cubes[0].solves.all[1];
    expect(solve).toMatchObject({ time: 14011, plus2: true, dnf: false, cubeId: cubes[0].id });
    expect(solve.endTime - solve.startTime).toBe(14011);
    expect(cubes.map((c: { category: string }) => c.category)).toEqual([
      "3x3",
      "2x2",
      "4x4",
      "3x3",
    ]);
  });

  it("phases that do not add up and multi-blind counts are reported", () => {
    const doc = parseDocument({
      format: "cubesynk",
      version: 1,
      createdAt: "2026-12-12T20:00:00.000Z",
      sources: [],
      sessions: [
        {
          id: "a",
          name: "MBLD",
          puzzle: "333mbf",
          order: 1,
          solves: [
            {
              at: 1000,
              time: 500,
              penalty: "none",
              phases: [100, 100],
              multi: { solved: 2, attempted: 3 },
            },
          ],
        },
        { id: "b", name: "Same", puzzle: "333", order: 2, variant: "X", solves: [] },
        { id: "c", name: "Same", puzzle: "333", order: 3, variant: "X", solves: [] },
      ],
    });
    expect(writeCsTimer(doc, opts).report.lost).toEqual([
      { what: "phase times that did not add up to the solve time", count: 1 },
      { what: "multi-blind cube counts", count: 1 },
    ]);
    const tw = writeTwisty(doc, opts).report;
    expect(tw.lost).toEqual([
      { what: "phase times", count: 1 },
      { what: "multi-blind cube counts", count: 1 },
    ]);
    expect(tw.adjusted).toEqual([{ what: 'sessions joined into "3x3 · X"', count: 1 }]);
    expect(writeNexus(doc, opts).report.lost[0]?.what).toMatch(/multi-blind solves/);
  });

  it("an empty document still makes a csTimer file csTimer can open", () => {
    const empty = parseDocument({
      format: "cubesynk",
      version: 1,
      createdAt: "2026-12-12T20:00:00.000Z",
      sources: [],
      sessions: [],
    });
    const parsed = JSON.parse(writeCsTimer(empty, opts).text);
    expect(parsed.session1).toEqual([]);
    expect(read(writeCsTimer(empty, opts).text).document.sessions).toEqual([]);
  });
});

describe("property: any document survives every app that supports its puzzle", () => {
  const solveArb: fc.Arbitrary<Solve> = fc.record(
    {
      at: fc.integer({ min: 0, max: 4_000_000_000 }).map((s) => s * 1000),
      time: fc.integer({ min: 0, max: 3_600_000 }),
      penalty: fc.constantFrom("none", "plus2", "dnf"),
      scramble: fc.stringMatching(/^[RUFLDB2' ]{1,40}$/),
      comment: fc.string({ maxLength: 30 }).filter((s) => !/[\r\n]/.test(s)),
    },
    { requiredKeys: ["at", "time", "penalty"] },
  );
  const docArb = fc
    .array(
      fc.record({
        puzzle: fc.constantFrom(
          "333",
          "222",
          "444",
          "pyram",
          "skewb",
          "minx",
          "sq1",
          "clock",
          "333oh",
        ),
        solves: fc.array(solveArb, { minLength: 1, maxLength: 8 }),
      }),
      { minLength: 1, maxLength: 4 },
    )
    .map(
      (sessions): CubeSynkDocument => ({
        format: "cubesynk",
        version: 1,
        createdAt: "2026-12-12T20:00:00.000Z",
        sources: [],
        sessions: sessions.map((s, i) => ({
          id: `s${i}`,
          name: `S${i}`,
          variant: `S${i}`,
          puzzle: s.puzzle,
          order: i + 1,
          solves: [...s.solves]
            .map(({ scramble, comment, ...x }) => ({
              ...x,
              ...(scramble ? { scramble } : {}),
              ...(comment ? { comment } : {}),
            }))
            .sort((a, b) => a.at - b.at),
        })),
      }),
    );
  const stable = (d: CubeSynkDocument) =>
    core(d).map(({ name: _name, ...s }) => ({
      ...s,
      solves: [...s.solves].sort((a, b) => a.at - b.at || a.time - b.time),
    }));

  it.each([
    ["csTimer", writeCsTimer],
    ["Twisty Timer", writeTwisty],
    ["NexusTimer", writeNexus],
  ])("%s", (_, write) => {
    fc.assert(
      fc.property(docArb, (doc) => {
        const back = read(write(doc, opts).text).document;
        expect(stable(back)).toEqual(stable(doc));
      }),
      { numRuns: 150 },
    );
  });
});

describe("defaults and puzzles a target cannot hold", () => {
  const doc = parseDocument({
    format: "cubesynk",
    version: 1,
    createdAt: "2026-12-12T20:00:00.000Z",
    sources: [],
    sessions: [
      {
        id: "a",
        name: "Feet",
        puzzle: "333ft",
        order: 1,
        solves: [{ at: 1000, time: 60000, penalty: "none" }],
      },
      {
        id: "b",
        name: "3x3",
        puzzle: "333",
        order: 2,
        solves: [{ at: 5000, time: 9000, penalty: "none" }],
      },
    ],
  });

  it("uses the real clock and random ids when none are given", () => {
    for (const write of [writeCsTimer, writeTwisty, writeNexus, writeCubeSynk]) {
      expect(write(doc).fileName).toMatch(/_\d{8}_\d{6}\./);
    }
    const cube = JSON.parse(writeNexus(doc).text)[0];
    expect(cube.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(cube.solves.all[0].id).toMatch(/^[0-9a-f-]{36}$/);
    expect(cube.createdAt).toBe(5000);
  });

  it("drops sessions of puzzles Twisty Timer and NexusTimer do not have, and says so", () => {
    expect(writeTwisty(doc, opts).report).toMatchObject({
      sessions: 1,
      solves: 1,
      lost: [{ what: "3x3 with feet solves (Twisty Timer has no such puzzle)", count: 1 }],
    });
    expect(writeNexus(doc, opts).report.lost).toEqual([
      { what: "3x3 with feet solves (NexusTimer has no such category)", count: 1 },
    ]);
  });

  it("an empty session becomes a cube created now", () => {
    const empty = {
      ...doc,
      sessions: [{ ...doc.sessions[1], solves: [] } as (typeof doc.sessions)[number]],
    };
    expect(JSON.parse(writeNexus(empty, opts).text)[0].createdAt).toBe(fixedNow().getTime());
  });
});
