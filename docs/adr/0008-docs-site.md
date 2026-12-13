# 0008. Docs site

- Status: accepted
- Date: 2026-12-12

## Options

| Option | For | Against |
|---|---|---|
| Astro Starlight | search built in, Markdown/MDX, Mermaid via plugin, fast static output | Node toolchain (same as the app) |
| MkDocs Material | mature | Python toolchain, second ecosystem |
| Docusaurus | popular | heavier |

## Decision

Astro Starlight in the `CubeSynk/docs` repository, published on GitHub Pages at
`docs.cubesynk.myptr.cc`. Sections: Guide (how to export from each app, convert, import
back), Format (spec + JSON Schema at `/schema/v1.json`), Library and CLI, Design (vision,
requirements, architecture, ADRs), Contributing, Changelog.

## Consequences

Design docs move from `cubesynk/docs/` to the docs repository once it exists; the main
repository keeps a link. The schema file is copied from the latest core release by the
docs build.
