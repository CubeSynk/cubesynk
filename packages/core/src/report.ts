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

export interface Count {
  what: string;
  count: number;
}

/** What happened while writing one target file. Shown to the user before the download. */
export interface WriteReport {
  app: AppId;
  sessions: number;
  solves: number;
  /** Values changed to fit the target (rounded dates, +2 folded into the time...). */
  adjusted: Count[];
  /** Data the target cannot hold (phases in Twisty Timer...). */
  lost: Count[];
}

export class WriteReportBuilder {
  private readonly adjustedMap = new Map<string, number>();
  private readonly lostMap = new Map<string, number>();

  adjust(what: string, count = 1): void {
    if (count > 0) this.adjustedMap.set(what, (this.adjustedMap.get(what) ?? 0) + count);
  }

  lose(what: string, count = 1): void {
    if (count > 0) this.lostMap.set(what, (this.lostMap.get(what) ?? 0) + count);
  }

  build(base: Omit<WriteReport, "adjusted" | "lost">): WriteReport {
    const list = (m: Map<string, number>) => [...m].map(([what, count]) => ({ what, count }));
    return { ...base, adjusted: list(this.adjustedMap), lost: list(this.lostMap) };
  }
}
