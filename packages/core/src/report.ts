import type { AppId } from "./model.js";

/** What happened while reading one file. Shown to the user before any download. */
export interface ReadReport {
  app: AppId;
  fileName?: string;
  sessions: number;
  solves: number;
  /** Solves or sessions left out, grouped by reason. */
  skipped: { reason: string; count: number }[];
  /** Things the user should check, such as a puzzle that could not be identified. */
  warnings: string[];
}

export class ReportBuilder {
  private readonly skips = new Map<string, number>();
  private readonly notes = new Set<string>();

  skip(reason: string, count = 1): void {
    if (count > 0) this.skips.set(reason, (this.skips.get(reason) ?? 0) + count);
  }

  warn(message: string): void {
    this.notes.add(message);
  }

  build(base: Omit<ReadReport, "skipped" | "warnings">): ReadReport {
    return {
      ...base,
      skipped: [...this.skips].map(([reason, count]) => ({ reason, count })),
      warnings: [...this.notes],
    };
  }
}
