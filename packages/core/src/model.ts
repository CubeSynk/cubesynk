import * as v from "valibot";
import { PUZZLES } from "./puzzles.js";

/** Apps CubeSynk knows. `unknown` is only for sources that could not be identified. */
export const APPS = ["cstimer", "twisty", "nexus", "cubedesk", "cubesynk", "unknown"] as const;
export type AppId = (typeof APPS)[number];

export const PENALTIES = ["none", "plus2", "dnf"] as const;
export type Penalty = (typeof PENALTIES)[number];

export const SCHEMA_URL = "https://docs.cubesynk.myptr.cc/schema/v1.json";

const nonNegativeInt = v.pipe(v.number(), v.integer(), v.minValue(0));
const isoDate = v.pipe(v.string(), v.isoTimestamp());
/** App-specific data the canonical model has no field for, keyed by app id. */
const ExtSchema = v.record(v.string(), v.unknown());

export const OriginSchema = v.object({
  source: v.pipe(v.string(), v.minLength(1)),
  ref: v.optional(v.string()),
  ext: v.optional(ExtSchema),
});

export const SolveSchema = v.object({
  at: nonNegativeInt,
  time: nonNegativeInt,
  penalty: v.picklist(PENALTIES),
  scramble: v.optional(v.string()),
  comment: v.optional(v.string()),
  phases: v.optional(v.array(nonNegativeInt)),
  multi: v.optional(
    v.pipe(
      v.object({ solved: nonNegativeInt, attempted: nonNegativeInt }),
      v.check((m) => m.solved <= m.attempted, "multi.solved cannot exceed multi.attempted"),
    ),
  ),
  origins: v.optional(v.array(OriginSchema)),
});

export const SessionSchema = v.object({
  id: v.pipe(v.string(), v.minLength(1)),
  name: v.string(),
  puzzle: v.picklist(PUZZLES),
  variant: v.optional(v.string()),
  order: v.pipe(v.number(), v.integer(), v.minValue(1)),
  origins: v.optional(v.array(OriginSchema)),
  solves: v.array(SolveSchema),
});

export const SourceSchema = v.object({
  id: v.pipe(v.string(), v.minLength(1)),
  app: v.picklist(APPS),
  fileName: v.optional(v.string()),
  readAt: isoDate,
  solveCount: v.optional(nonNegativeInt),
});

export const DocumentSchema = v.pipe(
  v.object({
    $schema: v.optional(v.string()),
    format: v.literal("cubesynk"),
    version: v.literal(1),
    createdAt: isoDate,
    generator: v.optional(v.object({ name: v.string(), version: v.string() })),
    sources: v.array(SourceSchema),
    sessions: v.array(SessionSchema),
  }),
  v.check((doc) => unique(doc.sources.map((s) => s.id)), "source ids must be unique"),
  v.check((doc) => unique(doc.sessions.map((s) => s.id)), "session ids must be unique"),
  v.check((doc) => {
    const ids = new Set(doc.sources.map((s) => s.id));
    return doc.sessions.every(
      (s) =>
        (s.origins ?? []).every((o) => ids.has(o.source)) &&
        s.solves.every((solve) => (solve.origins ?? []).every((o) => ids.has(o.source))),
    );
  }, "every origin must point to a source in the document"),
);

export type Origin = v.InferOutput<typeof OriginSchema>;
export type Solve = v.InferOutput<typeof SolveSchema>;
export type Session = v.InferOutput<typeof SessionSchema>;
export type Source = v.InferOutput<typeof SourceSchema>;
export type CubeSynkDocument = v.InferOutput<typeof DocumentSchema>;

function unique(values: readonly string[]): boolean {
  return new Set(values).size === values.length;
}

/** Result shown to the user: DNF, or the time plus the +2 penalty. */
export function result(solve: Pick<Solve, "time" | "penalty">): number | "DNF" {
  if (solve.penalty === "dnf") return "DNF";
  return solve.penalty === "plus2" ? solve.time + 2000 : solve.time;
}

export class FormatError extends Error {
  override readonly name = "FormatError";
  constructor(
    message: string,
    readonly issues: readonly string[] = [],
  ) {
    super(message);
  }
}

/** Validate an unknown value as a CubeSynk document, or throw a FormatError listing the problems. */
export function parseDocument(input: unknown): CubeSynkDocument {
  const res = v.safeParse(DocumentSchema, input);
  if (res.success) return res.output;
  const issues = res.issues.map((i) => {
    const path = v.getDotPath(i);
    return path ? `${path}: ${i.message}` : i.message;
  });
  const more = issues.length > 1 ? ` (and ${issues.length - 1} more)` : "";
  throw new FormatError(`Not a valid CubeSynk v1 document: ${issues[0]}${more}`, issues);
}
