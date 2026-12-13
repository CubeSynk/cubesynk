import { readFileSync } from "node:fs";

/** Read a file from the repository's `fixtures/` folder. */
export function fixture(path: string): string {
  return readFileSync(new URL(`../../../fixtures/${path}`, import.meta.url), "utf8");
}

export const fixedNow = () => new Date("2026-12-12T20:00:00.000Z");
