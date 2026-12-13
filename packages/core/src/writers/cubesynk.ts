import { type CubeSynkDocument, parseDocument, SCHEMA_URL } from "../model.js";
import { WriteReportBuilder } from "../report.js";
import { countSolves, stamp, type WriteOptions, type WriteResult } from "./common.js";

export interface CubeSynkWriteOptions extends WriteOptions {
  generator?: { name: string; version: string };
}

/** Write the canonical archive. Lossless: every origin and `ext` is kept. */
export function writeCubeSynk(
  doc: CubeSynkDocument,
  options: CubeSynkWriteOptions = {},
): WriteResult {
  const now = (options.now ?? (() => new Date()))();
  const { $schema: _old, generator: oldGenerator, ...rest } = parseDocument(doc);
  const generator = options.generator ?? oldGenerator;
  const out = {
    $schema: SCHEMA_URL,
    ...rest,
    createdAt: now.toISOString(),
    ...(generator ? { generator } : {}),
  };
  return {
    text: `${JSON.stringify(out, null, 2)}\n`,
    fileName: `cubesynk_${stamp(now)}.cubesynk.json`,
    report: new WriteReportBuilder().build({
      app: "cubesynk",
      sessions: doc.sessions.length,
      solves: countSolves(doc.sessions),
    }),
  };
}
