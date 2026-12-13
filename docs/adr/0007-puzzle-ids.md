# 0007. Canonical puzzle IDs

- Status: accepted
- Date: 2026-12-12

## Decision

Use WCA event IDs, plus a few non-WCA IDs:

| ID | Puzzle | csTimer `scrType` | Twisty `Puzzle` | Nexus `category` |
|---|---|---|---|---|
| `333` | 3x3 | `333` (and other 3x3 scramble types) | `333` | `3x3` |
| `222` | 2x2 | `222so` | `222` | `2x2` |
| `444` | 4x4 | `444wca` | `444` | `4x4` |
| `555` | 5x5 | `555wca` | `555` | `5x5` |
| `666` | 6x6 | `666wca` | `666` | `6x6` |
| `777` | 7x7 | `777wca` | `777` | `7x7` |
| `333oh` | 3x3 one-handed | `333oh` | `333oh` | `3x3 OH` |
| `333bf` | 3x3 blindfolded | `333ni` | `333bld` | `3x3 BLD`* |
| `444bf` | 4x4 blindfolded | `444bld` | `444bld` | |
| `555bf` | 5x5 blindfolded | `555bld` | `555bld` | |
| `333mbf` | multi-blind | `r3ni` | `333mbld` | |
| `333fm` | fewest moves | `333fm` | `333fmc` | |
| `333ft` | with feet (non-WCA now) | `333ft` | | |
| `pyram` | Pyraminx | `pyrso` | `pyra` | `Pyraminx` |
| `skewb` | Skewb | `skbso` | `skewb` | `Skewb` |
| `minx` | Megaminx | `mgmp` | `mega` | `Megaminx` |
| `sq1` | Square-1 | `sqrs` | `sq1` | `SQ1` |
| `clock` | Clock | `clkwca` | `clock` | `Clock` |
| `other` | anything else | any unknown | any unknown | any unknown |

\* NexusTimer category strings must be confirmed against a real export before the Nexus
writer ships (issue in v0.3).

Unknown source values map to `other`, keeping the original value in `origins[].ext` and
reporting it, so the user can fix the puzzle in the mapping screen.
