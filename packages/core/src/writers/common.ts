import type { CubeSynkDocument, Penalty, Session, Solve } from "../model.js";
import type { PuzzleId } from "../puzzles.js";
import type { WriteReport } from "../report.js";

export interface WriteOptions {
  /** Clock for file names and new dates; injectable for tests. */
  now?: () => Date;
  /** Id generator for apps that need ids (NexusTimer); injectable for tests. */
  newId?: () => string;
}

export interface WriteResult {
  text: string;
  /** A file name the target app would recognize. */
  fileName: string;
  report: WriteReport;
}

export function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** The first `ext.<app>` object found on these origins. */
export function extOf(
  item: Pick<Session, "origins"> | Pick<Solve, "origins">,
  app: string,
): Record<string, unknown> | undefined {
  for (const o of item.origins ?? []) {
    const e = o.ext?.[app];
    if (isRecord(e)) return e;
  }
  return undefined;
}

/** Invert a code → puzzle map, keeping the first code for each puzzle. */
export function invert(map: Record<string, PuzzleId>): Partial<Record<PuzzleId, string>> {
  const out: Partial<Record<PuzzleId, string>> = {};
  for (const [code, puzzle] of Object.entries(map)) out[puzzle] ??= code;
  return out;
}

export function sortedSessions(doc: CubeSynkDocument): Session[] {
  return [...doc.sessions].sort((a, b) => a.order - b.order);
}

/** Time as apps that store it with the +2 included (Twisty Timer, NexusTimer). */
export function shownTime(solve: { time: number; penalty: Penalty }): number {
  return solve.penalty === "plus2" ? solve.time + 2000 : solve.time;
}

export function countSolves(sessions: readonly Session[]): number {
  return sessions.reduce((n, s) => n + s.solves.length, 0);
}

const pad = (n: number) => String(n).padStart(2, "0");

/** `20261212_194555` in UTC, as csTimer names its exports. */
export function stamp(d: Date): string {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}_${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}`;
}
