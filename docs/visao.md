# Visão: CubeSynk

## Problema

Speedcubers usam mais de um timer: csTimer no computador, Twisty Timer no celular,
NexusTimer como app novo. Cada um guarda o histórico em um formato próprio. O resultado:

- o histórico fica espalhado, e nenhum app mostra a evolução completa;
- trocar de app perde dados (o NexusTimer importa tudo como 3x3; o csTimer, ao importar
  um backup, apaga o que já existe);
- não há um formato neutro para guardar backups a longo prazo.

## Público

- **Cubista que usa dois ou mais timers** e quer um histórico só.
- **Cubista migrando de app** e que não quer perder anos de solves.
- **Quem quer guardar backup** num formato aberto e documentado, independente de app.
- **Desenvolvedores de timers e ferramentas** que querem ler e escrever esses formatos
  (biblioteca e especificação abertas).

## Proposta

CubeSynk é uma plataforma de backups de timers de cubo mágico:

1. **Formato aberto** (CubeSynk Format, `.cubesynk.json`), versionado, com JSON Schema,
   sem perdas: guarda tudo o que os apps de origem guardam.
2. **Conversor no navegador**: solte backups de qualquer app suportado; veja sessões,
   puzzles e contagens; junte, remova duplicatas, renomeie e mapeie sessões; baixe o
   resultado no formato que quiser (CubeSynk, csTimer, Twisty Timer, NexusTimer).
3. **Privado por padrão**: os arquivos nunca saem do aparelho. Funciona offline (PWA).
4. **Biblioteca e CLI** abertas (`@cubesynk/core`, `cubesynk`) para quem quiser automatizar.

Diferencial: conversão correta de puzzle, penalidades e datas entre todos os pares, com
deduplicação ao juntar, e um relatório do que foi convertido, ajustado ou perdido.

## Objetivos e métricas

| Objetivo | Como medir | Meta v1 |
|---|---|---|
| Conversão sem perdas entre apps suportados | testes de ida e volta com fixtures | 100% dos campos comuns preservados |
| Juntar sem duplicar | testes com históricos sobrepostos | 0 duplicatas em casos conhecidos |
| Rápido mesmo com históricos grandes | 50 mil solves no navegador de celular médio | < 3 s para ler e converter |
| Fácil | fluxo soltar → baixar | ≤ 3 cliques no caso simples |

## Fora de escopo (v1)

- Contas de usuário e sincronização na nuvem.
- Timer próprio (o CubeSynk não cronometra).
- Estatísticas avançadas (só um resumo por sessão: contagem, melhor, média).
- Integração direta com as contas dos apps (só arquivos de backup).

## Alternativas existentes

| Alternativa | O que faz bem | O que falta |
|---|---|---|
| Conversor interno do csTimer | lê muitos formatos | só converte **para** csTimer; importar substitui os dados |
| Importação do NexusTimer | lê csTimer, Twisty, CubeDesk | só **para** NexusTimer; tudo vira 3x3 |
| Planilhas e scripts avulsos | flexíveis | manuais, frágeis, sem dedupe |

Ninguém converte em todas as direções nem junta históricos de vários apps.

## Riscos e premissas

- Formatos mudam sem aviso (NexusTimer muda com frequência): leitores tolerantes,
  detecção por esquema, fixtures atualizadas, issues por app.
- Não há especificação oficial: os formatos foram levantados do código-fonte dos apps.
- Importar no csTimer apaga os dados dele: a interface precisa avisar com clareza.
