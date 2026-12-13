import type { CubeSynkDocument } from "../model.js";
import { PUZZLE_NAMES } from "../puzzles.js";
import { CSTIMER_SCR_TYPES, puzzleFromScrType } from "../readers/cstimer.js";
import { WriteReportBuilder } from "../report.js";
import {
  countSolves,
  extOf,
  invert,
  isRecord,
  sortedSessions,
  stamp,
  type WriteOptions,
  type WriteResult,
} from "./common.js";

const SCR_FOR = invert(CSTIMER_SCR_TYPES);
const PENALTY = { none: 0, plus2: 2000, dnf: -1 } as const;

/**
 * Write a full csTimer backup (sessions, sessionData, minimal properties). Importing it
 * into csTimer replaces everything there, so the app must warn before the download.
 */
export function writeCsTimer(doc: CubeSynkDocument, options: WriteOptions = {}): WriteResult {
  const now = (options.now ?? (() => new Date()))();
  const report = new WriteReportBuilder();
  const sessions = sortedSessions(doc);
  const out: Record<string, unknown> = {};
  const sessionData: Record<string, unknown> = {};

  sessions.forEach((session, i) => {
    const n = i + 1;
    const meta = extOf(session, "cstimer")?.meta;
    // csTimer recomputes stats and dates; stale cached values would be wrong after a merge.
    const { stat: _stat, date: _date, ...kept } = isRecord(meta) ? meta : {};
    const opt = isRecord(kept.opt) ? { ...kept.opt } : {};
    const own = typeof opt.scrType === "string" ? opt.scrType : undefined;
    if (own === undefined || puzzleFromScrType(own) !== session.puzzle) {
      const code = SCR_FOR[session.puzzle];
      if (code) opt.scrType = code;
      else {
        delete opt.scrType;
        report.lose(
          `puzzle of "${PUZZLE_NAMES[session.puzzle]}" sessions (csTimer shows them as 3x3)`,
        );
      }
    }
    sessionData[n] = { ...kept, name: session.name, opt, rank: n };

    out[`session${n}`] = session.solves.map((solve) => {
      const times: number[] = [PENALTY[solve.penalty], solve.time];
      const phases = solve.phases;
      if (phases && phases.length > 1) {
        if (phases.reduce((a, b) => a + b, 0) === solve.time) {
          const ends: number[] = [];
          let acc = 0;
          for (const p of phases.slice(0, -1)) {
            acc += p;
            ends.push(acc);
          }
          times.push(...ends.reverse());
        } else report.lose("phase times that did not add up to the solve time");
      }
      if (solve.at % 1000 !== 0) report.adjust("dates rounded to the second");
      if (solve.multi) report.lose("multi-blind cube counts");
      const row: unknown[] = [
        times,
        solve.scramble ?? "",
        solve.comment ?? "",
        Math.round(solve.at / 1000),
      ];
      const extra = extOf(solve, "cstimer")?.extra;
      if (extra !== undefined) row.push(extra);
      return row;
    });
  });
  if (sessions.length === 0) {
    out.session1 = [];
    sessionData[1] = { name: "1", opt: {}, rank: 1 };
  }
  out.properties = { sessionData: JSON.stringify(sessionData) };

  return {
    text: JSON.stringify(out),
    fileName: `cstimer_${stamp(now)}.txt`,
    report: report.build({
      app: "cstimer",
      sessions: sessions.length,
      solves: countSolves(sessions),
    }),
  };
}
