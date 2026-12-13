# Requisitos: CubeSynk

## Requisitos funcionais

| ID | Requisito | Prioridade | Critério de aceite | Marco |
|---|---|---|---|---|
| RF-01 | Ler backup completo do csTimer (JSON), incluindo nomes, puzzle e ordem das sessões, fases e reconstruções | Must | fixtures csTimer lidas sem perda; sessões sem `sessionData` recebem nome padrão | v0.2 |
| RF-02 | Ler backup do Twisty Timer (CSV), incluindo categorias e MBLD | Must | fixtures lidas; uma sessão por Puzzle + Category | v0.2 |
| RF-03 | Ler backup do NexusTimer (JSON), ignorando solves com `isDeleted` | Must | fixtures lidas; solves excluídos contados no relatório | v0.2 |
| RF-04 | Detectar o formato do arquivo automaticamente | Must | arquivo de cada app reconhecido sem o usuário escolher; arquivo desconhecido dá erro claro | v0.2 |
| RF-05 | Formato canônico CubeSynk (JSON) versionado e com JSON Schema publicado | Must | esquema validado no CI; documentado no site de docs | v0.2 |
| RF-06 | Exportar para CubeSynk, csTimer, Twisty Timer e NexusTimer | Must | arquivo gerado é aceito pelo app de destino (teste manual registrado por app) e passa na validação do leitor | v0.3 |
| RF-07 | Juntar vários arquivos de origens diferentes | Must | sessões de todos os arquivos aparecem juntas | v0.3 |
| RF-08 | Remover duplicatas ao juntar | Must | mesmo solve vindo de dois apps aparece uma vez; relatório mostra quantos foram removidos | v0.3 |
| RF-09 | Mapear sessões: renomear, mudar puzzle, juntar sessões, excluir sessões | Must | alterações refletem no arquivo exportado | v0.3 |
| RF-10 | Pré-visualização: sessões, puzzle, nº de solves, período, melhor e média | Should | valores conferem com o app de origem nas fixtures | v0.3 |
| RF-11 | Relatório de conversão: o que foi convertido, ajustado (ex.: +2) ou perdido no destino (ex.: fases no Twisty) | Must | relatório exibido antes de baixar | v0.3 |
| RF-12 | Aviso antes de baixar para csTimer: importar substitui os dados do csTimer | Must | aviso visível com instrução de juntar antes | v0.3 |
| RF-13 | Biblioteca `@cubesynk/core` publicada no npm | Should | API documentada; usada pelo app web | v0.4 |
| RF-14 | CLI `cubesynk convert/merge/inspect` | Could | comandos documentados e testados | v0.4 |
| RF-15 | Ler CubeDesk (JSON) | Could | fixtures lidas | v0.4 |
| RF-16 | Filtrar por período e puzzle antes de exportar | Could | filtros aplicados no arquivo exportado | v0.4 |
| RF-17 | Interface em português e inglês | Should | todas as telas traduzidas; idioma do navegador por padrão | v0.3 |

## Requisitos não funcionais

| ID | Categoria | Requisito | Como verificar |
|---|---|---|---|
| RNF-01 | Privacidade | Arquivos processados só no navegador; nenhum dado de solve enviado a servidor; sem analytics com dados pessoais | CSP `connect-src 'self'`; teste e2e verifica ausência de requisições com conteúdo |
| RNF-02 | Desempenho | 50 mil solves lidos, juntados e exportados em < 3 s; interface não trava (Web Worker) | benchmark no CI com fixture grande |
| RNF-03 | Acessibilidade | WCAG 2.2 AA; operável por teclado; arrastar-e-soltar com alternativa por botão | axe no e2e; teste manual de teclado |
| RNF-04 | Compatibilidade | Chrome, Firefox, Safari e Edge atuais, desktop e celular | Playwright em chromium, firefox, webkit |
| RNF-05 | Offline | Funciona sem rede após a primeira visita (PWA) | teste e2e offline |
| RNF-06 | Segurança | Entrada tratada como não confiável: validação por esquema, limite de tamanho, sem `innerHTML` com dados do arquivo; CSP estrita | testes de fuzz no parser; Semgrep; CSP no smoke test |
| RNF-07 | Correção | Ida e volta (origem → CubeSynk → origem) preserva todos os campos que o destino suporta | testes de propriedade e de ida e volta |
| RNF-08 | Manutenibilidade | Cobertura ≥ 90% no core; parsers isolados por app | CI |
| RNF-09 | Disponibilidade | Site estático na borda; staging e produção separados | smoke test pós-deploy |
| RNF-10 | Abertura | Formato, esquema e código abertos (MIT); especificação no site de docs | repositórios públicos |

## Casos de uso

### UC-01: Juntar csTimer e Twisty Timer num backup só

- Ator: cubista.
- Fluxo: abre o site → solta o arquivo do csTimer e o do Twisty → vê as sessões das duas
  origens agrupadas por puzzle → junta "3x3 (csTimer)" com "333-Normal (Twisty)" →
  confere o relatório (N duplicatas removidas) → baixa `.cubesynk.json`.
- Erros: arquivo não reconhecido; arquivo corrompido (mostra a linha/campo do problema).

### UC-02: Migrar do Twisty Timer para o csTimer

- Fluxo: solta o CSV do Twisty → escolhe destino csTimer → lê o aviso de substituição →
  baixa o arquivo → importa no csTimer.
- Alternativo: quer manter o que já tem no csTimer → solta também o backup do csTimer,
  junta, e então exporta.

### UC-03: Levar o histórico para o NexusTimer com o puzzle certo

- Fluxo: solta csTimer → confere o puzzle de cada sessão (detectado do `scrType`) →
  destino NexusTimer → baixa → importa no Nexus.

### UC-04: Guardar um backup neutro

- Fluxo: solta os arquivos de todos os apps → baixa `.cubesynk.json` → mais tarde, abre o
  arquivo no CubeSynk e exporta para qualquer app.

### UC-05: Desenvolvedor usa a biblioteca

- Fluxo: `npm i @cubesynk/core` → `parse(arquivo)` → `toCsTimer(doc)`.

## Glossário

| Termo | Significado |
|---|---|
| Solve | Uma resolução cronometrada: tempo, penalidade, embaralhamento, data |
| Sessão | Grupo de solves nomeado pelo usuário (csTimer: sessão; Twisty: Puzzle+Category; Nexus: cubo) |
| Puzzle | Tipo de quebra-cabeça/evento (3x3, 2x2, OH, BLD...); ID canônico do WCA quando existe |
| Penalidade | Nenhuma, +2 (dois segundos) ou DNF (não terminou) |
| Fase (split) | Tempo parcial de uma etapa do solve (csTimer) |
| Documento CubeSynk | Arquivo `.cubesynk.json` no formato canônico |
