# Estado do projeto CubeSynk

Atualizado em: 2026-12-12 (noite). Lido no início de cada sessão; atualizado ao fim de cada fase.
Processo: skill `yamsol-skills:projeto-completo`. Projeto em inglês (UI e docs); este
arquivo fica em português por ser a nota de trabalho.

| Fase | Situação | Notas |
|---|---|---|
| 0. Pré-requisitos | feita, com pendência | org CubeSynk, gh com escopos, secrets Cloudflare na org (token só para DNS). Conectores conferidos: `ferramentas.md` |
| 1. Descoberta e requisitos | feita | `vision.md`, `requirements.md`, `research/formats.md`. NXTimer = NexusTimer |
| 2. Design e plano de execução | em andamento: direção B escolhida; tokens, estilos e 9 componentes no Figma; faltam cabeçalho, rodapé e telas (limite de chamadas do Figma Starter) | `architecture.md`, `data-model.md`, `adr/0001-0009`, `interface.md` + `design/prototype/`, `security.md`, `processes.md`, `execution-plan.md` |
| 3. GitHub: org, repos, kanban | feita | org, 3 repos, 33 issues, Project v2 #1 com campos; faltam as visões do quadro (só pela interface) |
| 4. Fundação e pipelines | em andamento | monorepo, CI, segurança e ruleset prontos (#2-#5); Vercel pronto (#6: projetos, domínios, deploy por API REST, preview em PR, staging no main, produção com aprovação, smoke test); DNS (#7) bloqueado pelo filtro de IP do token do Cloudflare, release (#8), site de docs (#9), perfil da org (#10) |
| 5. Implementação | em andamento | núcleo: formato v1 + JSON Schema (#12), leitores csTimer, Twisty, Nexus (#13-#15) e detecção (#16), ver `readers.md`. escritores (#20) e merge com deduplicação (#21) prontos. Próximo: relatório (#22) |
| 6. Entrega | pendente | |

## Decisões do usuário (2026-12-12)

- Só inglês.
- Backups reais podem ser publicados como fixtures.
- Hospedagem: GitHub Pages quando bastar, conectores quando precisar. Decidido Vercel (app: staging, previews, cabeçalhos) e GitHub Pages (docs), ADR 0004.
- Backend só se o pedido exigir: v1 sem backend (ADR 0001); Supabase fica disponível para uma biblioteca na nuvem no futuro.
- Interface genérica é anti-pattern: design próprio no Figma. Escolhida a direção B, Scorecard.
- Figma: https://www.figma.com/design/RmHclWVN5rh56tvNvxxjiV (plano Starter: 3 páginas e limite de chamadas via MCP).

## Endereços (planejados)

- Org: https://github.com/CubeSynk
- Produção: https://cubesynk.myptr.cc
- Staging: https://staging.cubesynk.myptr.cc
- Docs: https://docs.cubesynk.myptr.cc

## Pendências com o usuário

Ver "Needs from the owner" em `execution-plan.md`.

## Próximo passo

- Relatório de conversão (#22).
- Design: o usuário pediu para migrar do Figma para o Open Design (nexu-io/open-design, Apache-2.0). Aguarda autorização para baixar e instalar o app desktop (Windows, 444 MB). As telas (#23) e o app (#24-#28) dependem disso.
- DNS (#7): remover o filtro de IP do token do Cloudflare.
- Fixtures reais do Twisty Timer e do NexusTimer (#17): faltam os arquivos.
