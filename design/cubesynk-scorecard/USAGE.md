# Using CubeSynk Scorecard

- Link `tokens.css` and use only its variables; never hard-code colors or fonts.
- Start from the patterns in `components.html`; keep class names when you can.
- Screens are numbered form steps. Use the red step number once per section.
- At most one `.btn-judge` and one `.stackmat` per screen.
- Times: `.mono` / `td.num`, tabular figures, penalties in `.pen`, personal best in `.pb`.
- Fonts are local (`fonts/`); do not load web fonts from a CDN (the app's CSP is
  `default-src 'self'`).