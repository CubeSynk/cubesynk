# Design

The CubeSynk interface design lives here, as an [Open Design](https://github.com/nexu-io/open-design)
design system: `cubesynk-scorecard/` (manifest, `DESIGN.md`, `tokens.css`,
`components.html`, local fonts). It replaces the Figma file, which stays as history.

- Edit here, then copy the folder into Open Design's data directory
  (`%APPDATA%\Open Design\namespaces\release-stable-win\data\design-systems\` on Windows)
  so the app and its agents use the same version.
- `apps/web/src/styles/tokens.css` follows `cubesynk-scorecard/tokens.css` (aligned in #24).
- Screens are HTML in `screens/`; they are also in the local Open Design project `cubesynk`. To view them: `python -m http.server` in this folder, then open `/screens/landing.html`.