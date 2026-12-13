# Pesquisa: formatos de backup dos timers

Levantado em 2026-12-12 a partir do código-fonte de cada app (fontes no fim). Todos os
três apps são GPL-3.0: o CubeSynk documenta os formatos e implementa leitura e escrita
com código próprio, sem copiar código deles (ver ADR 0003).

## Resumo

| | csTimer | Twisty Timer | NexusTimer ("NX Timer") |
|---|---|---|---|
| Plataforma | Web (cstimer.net) | Android | Web/PWA (nexustimer.com) |
| Arquivo | JSON (`cstimer_*.txt`) | CSV `;` com aspas | JSON |
| Agrupamento | sessões `session1..N` | par Puzzle + Category | "cubos" (coleções) com categoria |
| Data do solve | **segundos** Unix (início) | **ms** Unix (fim) | ms Unix, `startTime` e `endTime` |
| Tempo | ms bruto, **sem** o +2 | ms **com** o +2 | ms **com** o +2 |
| Penalidade | `0` ok, `2000` +2, `-1` DNF | `0` ok, `1` +2, `2` DNF | `plus2`, `dnf` booleanos |
| Puzzle | `opt.scrType` da sessão (`333`, `222so`, `pyrso`...) | `333`, `222`, `pyra`, `mega`... | `category` (`3x3`, `2x2`...) |
| Fases/splits | sim (multi-fase) | não | não |
| Extras | reconstrução de smart cube, comentário, propriedades do app | comentário | bookmark, rating, `isDeleted`, `updatedAt` |
| Importar no app | **substitui tudo** (limpa o localStorage) | acrescenta | acrescenta (por cubo) |

## csTimer

Exportação completa ("Export to file"): um objeto JSON.

```json
{
  "session1": [ [[0, 10423], "R U R' ...", "", 1702400000], ... ],
  "session2": [ ... ],
  "properties": { "sessionData": "{\"1\":{\"name\":\"3x3\",\"opt\":{\"scrType\":\"333\"},\"rank\":1,...}}", ... }
}
```

- `sessionN`: lista de solves. Pode vir como array ou como string JSON (o leitor do
  próprio csTimer aceita os dois).
- Solve: `[tempos, embaralhamento, comentário, timestamp, extra?]`.
  - `tempos = [penalidade, t_total, ...]`. Penalidade `0`, `2000` (+2) ou `-1` (DNF).
    `t_total` em ms **sem** a penalidade. Com fases, os itens seguintes são tempos
    acumulados das fases, do fim para o início.
  - `timestamp` em segundos Unix, momento do solve.
  - `extra` opcional: reconstrução (`"R@120 U@340 ..."`, tipo de puzzle, nº de movimentos),
    vinda de smart cube.
- `properties.sessionData`: **string** JSON com metadados por índice de sessão: `name`,
  `opt` (`scrType`, `phases`...), `rank` (ordem), `stat`, `date`.
  Versões antigas usam `scr` e `phases` direto no objeto da sessão.
- `properties` guarda também todas as preferências do app.
- Importar um backup completo **apaga os dados atuais** do csTimer (o código limpa o
  localStorage, preservando só dados de conta). Por isso: juntar antes, importar depois.
- csTimer também exporta CSV por sessão (`No.;Time;Comment;Scramble;Date;P.1...`).
- O csTimer tem seu próprio conversor (`tdconverter.js`) que lê Twisty Timer, CubeDesk,
  BlockKeeper, DCTimer e outros, convertendo para sessões csTimer. Útil como referência
  de mapeamento de puzzles.

Códigos de puzzle (`scrType`) comuns: `333`, `222so`, `444wca`, `555wca`, `666wca`,
`777wca`, `pyrso`, `skbso`, `mgmp`, `sqrs`, `clkwca`, `333oh`, `333ni` (BLD), `444bld`,
`555bld`, `r3ni` (MBLD), `333fm`, `333ft`.

## Twisty Timer

Backup ("Export backup"): CSV com separador `;`, todos os campos entre aspas, cabeçalho
com vírgulas:

```
Puzzle,Category,Time(millis),Date(millis),Scramble,Penalty,Comment
"333";"Normal";"10423";"1702400010423";"R U R' ...";"0";""
```

- `Puzzle`: `333`, `222`, `444`, `555`, `666`, `777`, `pyra`, `skewb`, `mega`, `sq1`,
  `clock`, `333oh`, `333bld`, `444bld`, `555bld`, `333mbld`, `333fmc`.
- `Category`: subcategoria livre criada pelo usuário (`Normal` é a padrão).
- `Time(millis)`: tempo **já com** o +2.
- `Date(millis)`: ms Unix.
- `Penalty`: `0` nenhum, `1` +2, `2` DNF.
- MBLD codifica pontos e cubos dentro do campo de tempo (o conversor do csTimer decodifica).
- Também existe exportação "externa" por puzzle e categoria: `"tempo";"scramble";"data ISO";"DNF"?`,
  sem cabeçalho, com tempo formatado (`1:02.34`).
- O nome antigo do app (Cubic Timer) usa o mesmo formato com o cabeçalho entre aspas.
- Último commit no repositório: 2023 (app estável, sem mudanças de formato esperadas).

## NexusTimer

Backup: JSON, lista de "cubos" (coleções por puzzle):

```json
[{
  "id": "…", "name": "Main 3x3", "category": "3x3",
  "createdAt": 1702400000000, "favorite": false,
  "solves": {
    "session": [ /* solves da sessão atual */ ],
    "all":     [ /* histórico */ ]
  }
}]
```

Solve: `id`, `startTime`, `endTime` (ms), `scramble`, `time` (ms, com +2), `plus2`,
`dnf?`, `bookmark`, `rating`, `cubeId`, `comment?`, `updatedAt?`, `isDeleted?`.

- O NexusTimer já importa csTimer (tudo como 3x3, sem nomes de sessão), Twisty Timer
  (uma coleção por Puzzle-Category, também marcada 3x3) e CubeDesk. Ou seja, a conversão
  dele perde a categoria; o CubeSynk mapeia o puzzle certo.
- `isDeleted` indica exclusão lógica (sincronização). Solves excluídos não devem virar
  solves ativos na conversão.
- App muito ativo (commits diários): o formato pode mudar. Leitor deve ser tolerante a
  campos novos e testado contra exemplos atualizados.

## Bônus: CubeDesk

`{"sessions":[{id,name,created_at,order}], "solves":[{scramble, started_at, ended_at,
time, raw_time (s), cube_type, dnf, plus_two, session_id, notes?...}]}`. Uma sessão do
CubeDesk mistura puzzles. Lido por csTimer e NexusTimer; candidato a fonte na v0.2.

## Armadilhas que o conversor precisa tratar

1. Unidades de data diferentes (s x ms) e momento diferente (início x fim do solve).
2. +2 incluído ou não no tempo, conforme o app.
3. DNF: guardar o tempo bruto mesmo assim (csTimer e Nexus guardam).
4. Nomes de puzzle diferentes em cada app; uma tabela canônica (IDs de evento WCA) resolve.
5. Sessão csTimer sem `sessionData` (backup antigo ou corrompido).
6. Fases do csTimer não têm equivalente nos outros: preservar em campo de extensão.
7. Duplicatas ao juntar o mesmo histórico vindo de dois apps (ex.: importei o csTimer no
   Nexus e agora junto os dois): chave por (puzzle, timestamp ± tolerância, tempo,
   scramble).
8. CSV com aspas, `;` dentro de comentários, quebras de linha e BOM.
9. Arquivos grandes (dezenas de milhares de solves): processar em Web Worker.

## Fontes

- csTimer, exportação: https://github.com/cs0x7f/cstimer/blob/master/src/js/export.js
- csTimer, conversor de outros timers: https://github.com/cs0x7f/cstimer/blob/master/src/js/lib/tdconverter.js
- csTimer, metadados de sessão: https://github.com/cs0x7f/cstimer/blob/master/src/js/stats/stats.js
- Twisty Timer, export/import: https://github.com/aricneto/TwistyTimer/blob/master/app/src/main/java/com/aricneto/twistytimer/activity/MainActivity.java
- NexusTimer, import e esquema: https://github.com/bryanlundberg/NexusTimer/blob/main/src/features/manage-backup/lib/importDataFromFile.ts
