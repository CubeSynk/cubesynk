# Estado do projeto CubeSynk

Atualizado em: 2026-12-12. Lido no início de cada sessão; atualizado ao fim de cada fase.
Processo: skill `yamsol-skills:projeto-completo`. Projeto em inglês (UI e docs); este
arquivo fica em português por ser a nota de trabalho.

| Fase | Situação | Notas |
|---|---|---|
| 0. Pré-requisitos | feita, com pendência | org CubeSynk, gh com escopos, secrets Cloudflare na org. Token sem Workers Scripts Edit |
| 1. Descoberta e requisitos | feita | `vision.md`, `requirements.md`, `research/formats.md`. NXTimer = NexusTimer |
| 2. Design e plano de execução | feita, aguardando aprovação | `architecture.md`, `data-model.md`, `adr/0001-0009`, `interface.md` + `design/prototype/`, `security.md`, `processes.md`, `execution-plan.md` |
| 3. GitHub: org, repos, kanban | pendente | |
| 4. Fundação e pipelines | pendente | |
| 5. Implementação | pendente | |
| 6. Entrega | pendente | |

## Decisões do usuário (2026-12-12)

- Só inglês.
- Backups reais podem ser publicados como fixtures.
- Hospedagem: deixou a escolha; decidido Workers com assets (app) e GitHub Pages (docs), ADR 0004.

## Endereços (planejados)

- Org: https://github.com/CubeSynk
- Produção: https://cubesynk.myptr.cc
- Staging: https://staging.cubesynk.myptr.cc
- Docs: https://docs.cubesynk.myptr.cc

## Pendências com o usuário

Ver "Needs from the owner" em `execution-plan.md`.

## Próximo passo

- Aprovação do plano de execução → fase 3.
