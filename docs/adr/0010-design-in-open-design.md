# 0010. Design in Open Design, versioned in the repo

- Status: accepted
- Date: 2026-12-13
- Supersedes: the Figma part of ADR 0002 ("tokens generated from the Figma variables")

## Context

The Scorecard direction, its tokens and nine components were drawn in Figma. The team is
on the Figma Starter plan: three pages per file and a small monthly budget of MCP calls,
which ran out before the header, footer and screens were drawn. The owner asked to move
the design to [Open Design](https://github.com/nexu-io/open-design) (Apache-2.0, local
first, uses the coding agent as the designer, design systems as `DESIGN.md` +
`tokens.css` packages, Claude Code MCP).

## Decision

- The design system is an Open Design package in this repo:
  `design/cubesynk-scorecard/` (manifest, `DESIGN.md`, `tokens.css`, `components.css`,
  `components.html`, `USAGE.md`, the three fonts as local woff2).
- Screens are plain HTML in `design/screens/` that use only that package. They are the
  reference for the Svelte components; issue #24 brings the app's `tokens.css` in line with the package's names and values.
- The repo is the source of truth. The package is copied into Open Design's data folder
  and the screens are uploaded to the local Open Design project `cubesynk`, where they
  can be iterated with its agent, critique and export tools; results come back as PRs.
- The Figma file stays read-only as history.

## Consequences

- No call limits; the design is reviewable in PRs and diffable.
- Design review (NFR-13) is done against `design/` instead of Figma.
- Open Design is local: there is no hosted link to share. Share screenshots, or serve
  `design/` (`python -m http.server` in `design/`) to view the screens.
- Open Design is young (0.x). If it goes away, the package is still plain CSS and HTML.