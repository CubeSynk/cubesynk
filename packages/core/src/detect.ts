import { parseDocument } from "./model.js";
import { type ReadOptions, type ReadResult, readCsTimer } from "./readers/cstimer.js";
import { looksLikeNexus, readNexus } from "./readers/nexus.js";
import { isTwistyHeader, readTwisty } from "./readers/twisty.js";
import { ReportBuilder } from "./report.js";

export type DetectedFormat = "cubesynk" | "cstimer" | "twisty" | "nexus";

export class UnknownFormatError extends Error {
  override readonly name = "UnknownFormatError";
}

const EXPECTED =
  "Expected a backup from csTimer (Export to file), Twisty Timer (Export backup), NexusTimer, or a CubeSynk archive.";

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** Recognize a backup from its content (never from its file name). */
export function detect(text: string): DetectedFormat | undefined {
  const trimmed = text.replace(/^\uFEFF/, "").trimStart();
  const firstLine = trimmed.split(/\r?\n/, 1)[0] ?? "";
  if (isTwistyHeader(firstLine)) return "twisty";
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return undefined;
  let root: unknown;
  try {
    root = JSON.parse(trimmed);
  } catch {
    return undefined;
  }
  if (isRecord(root)) {
    if (root.format === "cubesynk") return "cubesynk";
    if (Object.keys(root).some((k) => /^session\d+$/.test(k))) return "cstimer";
    if (isRecord(root.properties) && "sessionData" in root.properties) return "cstimer";
    return undefined;
  }
  return looksLikeNexus(root) ? "nexus" : undefined;
}

/** Read any supported backup, choosing the reader from the content. */
export function read(
  text: string,
  options: ReadOptions = {},
): ReadResult & { format: DetectedFormat } {
  const format = detect(text);
  switch (format) {
    case "cstimer":
      return { format, ...readCsTimer(text, options) };
    case "twisty":
      return { format, ...readTwisty(text, options) };
    case "nexus":
      return { format, ...readNexus(text, options) };
    case "cubesynk": {
      const document = parseDocument(JSON.parse(text.replace(/^\uFEFF/, "")));
      const solves = document.sessions.reduce((n, s) => n + s.solves.length, 0);
      const base = { app: "cubesynk" as const, sessions: document.sessions.length, solves };
      const report = new ReportBuilder().build(
        options.fileName ? { ...base, fileName: options.fileName } : base,
      );
      return { format, document, report };
    }
    default: {
      const name = options.fileName ? `"${options.fileName}"` : "This file";
      throw new UnknownFormatError(`${name} is not a timer backup CubeSynk knows. ${EXPECTED}`);
    }
  }
}
