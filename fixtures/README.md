# Fixtures

Backups used by the tests.

- `real/`: real exports from the project owner, published with their consent
  (2026-12-12). Never edit them; add new files instead.
  - `cstimer/recent-14-solves.txt`: csTimer export, one 3x3 session with 14 solves and
    14 empty default sessions, session names stored as numbers, empty `opt`.
  - `cstimer/2022-59-solves.txt`: csTimer export from 2022, 59 solves.
- `synthetic/`: small hand-written files for edge cases (penalties, phases, missing
  `sessionData`, unknown puzzles...). Each file says what it covers in its name.
- `incoming/`: drop new real backups here; git ignores this folder.
