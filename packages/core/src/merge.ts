import type { CubeSynkDocument, Origin, Session, Solve, Source } from "./model.js";

export interface MergeOptions {
  /** Remove the same solve coming from two sources (ADR 0006). Default true. */
  dedupe?: boolean;
  now?: () => Date;
}

export interface MergeReport {
  sources: number;
  sessions: number;
  /** Solves in the result, after duplicates were removed. */
  solves: number;
  /** Solves removed because another source had the same solve. */
  duplicates: number;
  /** Sessions left with no solves after removing duplicates (removed too). */
  emptiedSessions: number;
}

export interface MergeResult {
  document: CubeSynkDocument;
  report: MergeReport;
}

/** ADR 0006 tolerances. */
export const MATCH = { atMs: 2000, timeMs: 10 } as const;

const normalizeScramble = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();

const sourcesOf = (s: Solve) => new Set((s.origins ?? []).map((o) => o.source));

/** True when two solves from different sources are the same solve (ADR 0006). */
export function sameSolve(a: Solve, b: Solve): boolean {
  if (a.penalty !== b.penalty) return false;
  if (Math.abs(a.at - b.at) > MATCH.atMs) return false;
  if (Math.abs(a.time - b.time) > MATCH.timeMs) return false;
  if (a.scramble && b.scramble && normalizeScramble(a.scramble) !== normalizeScramble(b.scramble)) {
    return false;
  }
  const sa = sourcesOf(a);
  return ![...sourcesOf(b)].some((s) => sa.has(s));
}

/** Fold `other` into `keep`: most precise date, every comment and origin, phases if missing. */
function absorb(keep: Solve, other: Solve): void {
  if (keep.at % 1000 === 0 && other.at % 1000 !== 0) keep.at = other.at;
  const comments = [keep.comment, other.comment].filter((c): c is string => !!c);
  const distinct = [...new Set(comments)];
  if (distinct.length > 0) keep.comment = distinct.join(" | ");
  if (!keep.scramble && other.scramble) keep.scramble = other.scramble;
  if (!keep.phases && other.phases) keep.phases = other.phases;
  if (!keep.multi && other.multi) keep.multi = other.multi;
  keep.origins = [...(keep.origins ?? []), ...(other.origins ?? [])];
}

/**
 * Merge documents into one. Source and session ids are renumbered so they never collide;
 * sessions keep their order, file after file. With `dedupe`, a solve that appears in two
 * sources is kept once, in the session that comes first.
 */
export function merge(docs: readonly CubeSynkDocument[], options: MergeOptions = {}): MergeResult {
  const now = (options.now ?? (() => new Date()))().toISOString();
  const sources: Source[] = [];
  const sessions: Session[] = [];

  for (const doc of docs) {
    const ids = new Map<string, string>();
    for (const s of doc.sources) {
      const id = `src-${sources.length + 1}`;
      ids.set(s.id, id);
      sources.push({ ...s, id });
    }
    const remap = (origins: readonly Origin[] | undefined) =>
      origins?.map((o) => ({ ...o, source: ids.get(o.source) ?? o.source }));
    for (const session of [...doc.sessions].sort((a, b) => a.order - b.order)) {
      const copy: Session = {
        ...session,
        id: `ses-${sessions.length + 1}`,
        order: sessions.length + 1,
        solves: session.solves.map((solve) => {
          const s: Solve = { ...solve };
          const origins = remap(solve.origins);
          if (origins) s.origins = origins;
          return s;
        }),
      };
      const origins = remap(session.origins);
      if (origins) copy.origins = origins;
      sessions.push(copy);
    }
  }

  const wasEmpty = sessions.map((s) => s.solves.length === 0);
  let duplicates = 0;
  if (options.dedupe ?? true) {
    const byPuzzle = new Map<string, { session: number; solve: Solve }[]>();
    sessions.forEach((session, index) => {
      const list = byPuzzle.get(session.puzzle) ?? [];
      for (const solve of session.solves) list.push({ session: index, solve });
      byPuzzle.set(session.puzzle, list);
    });
    const removed = new Set<Solve>();
    for (const list of byPuzzle.values()) {
      list.sort((a, b) => a.solve.at - b.solve.at);
      let start = 0;
      for (let i = 0; i < list.length; i++) {
        const cur = list[i] as (typeof list)[number];
        while ((list[start] as (typeof list)[number]).solve.at < cur.solve.at - MATCH.atMs) start++;
        for (let j = start; j < i; j++) {
          const prev = list[j] as (typeof list)[number];
          if (removed.has(prev.solve) || !sameSolve(prev.solve, cur.solve)) continue;
          const [keep, drop] = prev.session <= cur.session ? [prev, cur] : [cur, prev];
          absorb(keep.solve, drop.solve);
          removed.add(drop.solve);
          duplicates++;
          break;
        }
      }
    }
    for (const session of sessions) {
      session.solves = session.solves.filter((s) => !removed.has(s));
    }
  }

  const before = sessions.length;
  const kept = sessions.filter((s, i) => s.solves.length > 0 || wasEmpty[i]);
  kept.forEach((s, i) => {
    s.order = i + 1;
    s.solves.sort((a, b) => a.at - b.at);
  });

  return {
    document: { format: "cubesynk", version: 1, createdAt: now, sources, sessions: kept },
    report: {
      sources: sources.length,
      sessions: kept.length,
      solves: kept.reduce((n, s) => n + s.solves.length, 0),
      duplicates,
      emptiedSessions: before - kept.length,
    },
  };
}
