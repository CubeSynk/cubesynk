# CubeSynk

Convert, merge and keep your speedcubing timer backups. Drop a csTimer, Twisty Timer or
NexusTimer backup, review your sessions, and download one file for the app you are
moving to, or a neutral CubeSynk archive that keeps everything.

Your files are read in your browser. Nothing is uploaded.

> Status: early development. The format and the app are not ready yet.
> Follow the plan on the [roadmap board](https://github.com/orgs/CubeSynk/projects/1).

## Supported apps

| App          | Read           | Write          |
| ------------ | -------------- | -------------- |
| csTimer      | planned (v0.2) | planned (v0.3) |
| Twisty Timer | planned (v0.2) | planned (v0.3) |
| NexusTimer   | planned (v0.2) | planned (v0.3) |
| CubeDesk     | planned (v0.4) |                |

## Links

- App: https://cubesynk.myptr.cc (staging: https://staging.cubesynk.myptr.cc)
- Docs and format spec: https://docs.cubesynk.myptr.cc
- Design: [`docs/interface.md`](docs/interface.md) and [`design/`](design/README.md) (Open Design system and screens)
- Architecture and decisions: [`docs/architecture.md`](docs/architecture.md), [`docs/adr/`](docs/adr)

## Repository layout

```text
packages/core   @cubesynk/core: format, readers, writers, merge (no DOM)
packages/cli    cubesynk command line
apps/web        the converter app (Svelte 5 + Vite, static)
docs/           vision, requirements, architecture, ADRs
fixtures/       real and synthetic backups used by tests
```

## Development

Requires Node (see `.nvmrc`) and pnpm (`corepack enable`).

```sh
pnpm install
pnpm test
pnpm dev        # web app on http://localhost:5173
```

Contributions follow [`docs/processes.md`](docs/processes.md): an issue first, a branch
per issue, a pull request with Conventional Commits.

## License

MIT. CubeSynk is a clean-room implementation and is not affiliated with the WCA,
csTimer, Twisty Timer or NexusTimer.
