# 0003. Own implementation and MIT license

- Status: accepted
- Date: 2026-12-12

## Context

csTimer, Twisty Timer and NexusTimer are GPL-3.0. Their source code is where the formats
are documented (see `research/formats.md`). File formats are facts; code is a work.

## Options

| Option | For | Against |
|---|---|---|
| Reuse their code (GPL-3.0 project) | faster | forces GPL on `@cubesynk/core`, limiting who can embed it |
| Own code from documented formats, MIT | anyone can embed the library, including those apps | must write and test it ourselves |

## Decision

Write readers and writers from the format descriptions in `research/formats.md` and real
sample files. Do not copy code from those projects. License everything MIT.

## Consequences

The research doc is the reference; tests use real backups (donated by the maintainer,
published with consent) and synthetic files.
