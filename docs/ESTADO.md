# Estado do projeto CubeSynk

Atualizado em: 2026-12-13. Lido no início de cada sessão; atualizado ao fim de cada fase.
Processo: skill `yamsol-skills:projeto-completo`. Projeto em inglês (UI e docs); este
arquivo fica em português por ser a nota de trabalho.

| Fase | Situação | Notas |
|---|---|---|
| 0. Pré-requisitos | feita, com pendência | org CubeSynk, gh com escopos, secrets Cloudflare na org (token só para DNS). Conectores conferidos: `ferramentas.md` |
| 1. Descoberta e requisitos | feita | `vision.md`, `requirements.md`, `research/formats.md`. NXTimer = NexusTimer |
| 2. Design e plano de execução | feita: direção B (Scorecard) migrada do Figma para o Open Design (ADR 0010); design system, cabeçalho, rodapé e telas Landing, Converter e Export (desktop e mobile) em `design/` (#23) | `architecture.md`, `data-model.md`, `adr/0001-0010`, `interface.md` + `design/`, `security.md`, `processes.md`, `execution-plan.md` |
| 3. GitHub: org, repos, kanban | feita | org, 3 repos, 33 issues, Project v2 #1 com campos; faltam as visões do quadro (só pela interface) |
| 4. Fundação e pipelines | em andamento | monorepo, CI, segurança e ruleset prontos (#2-#5); Vercel pronto (#6: projetos, domínios, deploy por API REST, preview em PR, staging no main, produção com aprovação, smoke test); DNS (#7) bloqueado pelo filtro de IP do token do Cloudflare, release (#8), site de docs (#9), perfil da org (#10) |
| 5. Implementação | em andamento | núcleo: formato v1 + JSON Schema (#12), leitores csTimer, Twisty, Nexus (#13-#15) e detecção (#16), ver `readers.md`. escritores (#20) e merge com deduplicação (#21) prontos. Próximo: relatório (#22) |
| 6. Entrega | pendente | |

## Decisões do usuário (2026-12-12)

- Só inglês.
- Backups reais podem ser publicados como fixtures.
- Hospedagem: GitHub Pages quando bastar, conectores quando precisar. Decidido Vercel (app: staging, previews, cabeçalhos) e GitHub Pages (docs), ADR 0004.
- Backend só se o pedido exigir: v1 sem backend (ADR 0001); Supabase fica disponível para uma biblioteca na nuvem no futuro.
- Interface genérica é anti-pattern: design próprio. Escolhida a direção B, Scorecard.
- 2026-12-13: design migrado do Figma para o Open Design 0.27.4 (app local + MCP `open-design`, projeto `cubesynk`), ADR 0010. A fonte da verdade é `design/` no repo. Figma (https://www.figma.com/design/RmHclWVN5rh56tvNvxxjiV) fica só como histórico.

## Endereços (planejados)

- Org: https://github.com/CubeSynk
- Produção: https://cubesynk.myptr.cc
- Staging: https://staging.cubesynk.myptr.cc
- Docs: https://docs.cubesynk.myptr.cc

## Pendências com o usuário

Ver "Needs from the owner" em `execution-plan.md`.

## Próximo passo

- Relatório de conversão (#22).
- App web a partir de `design/`: tokens (#24, alinhar `apps/web/src/styles/tokens.css` aos nomes do pacote), drop zone e worker (#25), tabela de sessões (#26), export (#27), e2e (#28).
- DNS (#7): remover o filtro de IP do token do Cloudflare.
- Fixtures reais do Twisty Timer e do NexusTimer (#17): faltam os arquivos.
