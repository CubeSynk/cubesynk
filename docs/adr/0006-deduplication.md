# 0006. Solve matching when merging

- Status: accepted
- Date: 2026-12-12

## Context

The same solve can arrive from two apps (history imported from csTimer into NexusTimer,
then both backups dropped into CubeSynk). Timestamps differ in precision (csTimer stores
seconds) and in moment (start vs end); +2 is stored differently.

## Decision

Two solves are the same when all hold:

1. same canonical puzzle;
2. `|at₁ − at₂| ≤ 2000 ms`, or `≤ time + 2000 ms` when one source is known to store the
   start of the solve;
3. same `penalty`, and `|time₁ − time₂| ≤ 10 ms`;
4. same scramble after normalizing whitespace and case, when both have one.

The merged solve keeps the most precise `at`, the union of comments (distinct, joined by
` | `), phases if either has them, and every origin with its `ext`.

Matching runs per puzzle, sorted by `at`, with a sliding window: O(n log n).

## Consequences

Two genuinely different solves would need the same puzzle, scramble, time within 10 ms
and finish within 2 s: practically impossible. The report lists how many matched, and
the user can turn dedupe off.
