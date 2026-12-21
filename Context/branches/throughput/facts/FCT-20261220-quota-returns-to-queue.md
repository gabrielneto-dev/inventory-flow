---
id: CTX-FCT-20261220-quota-returns-to-queue
type: fact
title: Etapa 5a em produção — cota persistente devolve a foto à fila (status espera)
branch: throughput
tags: [queue, rate-limit, gemini, google-sheets, n8n, workflow]
status: active
confidence: high
created_at: 2026-12-20
updated_at: 2026-12-21
source_ids: []
related: [CTX-FCT-20261219-own-queue-live, CTX-DEC-20261219-own-photo-queue, CTX-PLN-20261218-overload-protection, CTX-EXP-20261220-post-5a-production-tests, CTX-PLN-20261221-network-errors-and-ipc, CTX-RSK-20261215-no-workflow-rollback]
depends_on: [CTX-DEC-20261219-own-photo-queue]
supersedes: null
superseded_by: null
valid_from: 2026-12-20
valid_until: null
revisit_at: null
---

# Cota persistente devolve a foto à fila (publicado em 20/12, ~23:45–23:55 UTC)

## Versões
| Workflow | Antes | Agora |
|---|---|---|
| IV - Fila de Fotos (`6RywuICUu6fpKEFa`) | `4f4c520a` | **`fb592958`** (17 nós) |
| IV - Inventário (`ZPSEPiNXGXbLJ2FJ`) | `78fb0671` | **`240cb35b`** (75 nós) |
| Roteador | `d1b7b216` | sem mudança |

- O rascunho é igual à versão publicada em todos (conferido em 21/12 ~02:40 UTC).
- **`78fb0671` × `fcc56b32`:** inferência pela comparação das cópias. Só o `method: GET` (valor padrão) saiu dos nós HTTP do Drive; nenhuma mudança de comportamento.
- **Cópias em `backups/n8n/`:**
  - `IV-Inventario_78fb0671_2026-12-20.json`;
  - `IV-Inventario_a8e4f41b-rascunho_2026-12-20.json` (rascunho antes da correção do QA);
  - `IV-Inventario_240cb35b_2026-12-20.json`;
  - `IV-Fila-de-Fotos_4f4c520a_2026-12-20.json`;
  - `IV-Fila-de-Fotos_fb592958_2026-12-20.json`.
- **Desfazer:** republicar o Inventário `78fb0671` primeiro e depois a Fila `4f4c520a`. Na ordem inversa, uma foto já em `espera` ficaria presa com ⏳.

## Como funciona
- **Inventário.** Antes, a cota que persistia depois das 4 esperas internas (20–60 s cada) dava ⚠️. Agora:
  - **Três pontos de decisão:**
    - `Gemini: Devolver?`, na saída falsa de `Cota no Gemini?`;
    - `Leitura: Devolver?`, na de `Cota na Leitura?`;
    - `Gravação: Devolver?`, na de `Cota na Gravação?`.
    - Regex igual à dos IFs de cota, sem `$runIndex`, e só se a foto veio da fila e `tentativas + 1 < 3`.
  - **`Cota: Devolver à Fila`** (Data Table update):
    - **filtro:** `msg_id`, `status = processando` e **`execucao = $execution.id`** (correção do bug do QA: não toma a linha de outra execução);
    - **grava:** `status espera`, `tentativas + 1`, `pego_por ''`, `pego_em = agora + 180–240 s` e o motivo "cota <etapa>: devolvida à fila (tentativa N)".
  - **`Cota: Conferir` → `Cota: Devolveu?`** relê a linha. Só aceita se for `espera`, da mesma `execucao`, com `tentativas` certas.
    - Senão vai para `Emoji Erro` (⚠️).
    - Motivo: o nó Data Table segue em frente mesmo com erro (`CTX-FCT-20261219-datatable-node-error-passthrough`).
  - **Na devolução, a execução termina sem reação e sem `Log Final`:** a foto continua ⏳ e a `mensagem` é mantida.
- **Fila.** Cada batida de 10 s também roda `Esperas Vencidas` (status `espera` e `pego_em < agora`) → `Liberar` (`na_fila`, `pego_por ''`). A próxima batida pega a foto normalmente.
- **Limite:** no máximo 2 devoluções, ou seja, 3 execuções por foto. Na 3ª, o erro dá ⚠️.
- **Efeito aceito na especificação** (bug 3 do QA, BAIXO): uma foto que volta da fila (`tentativas > 0`) e acha o próprio serial na planilha dá ✅ sem gravar, nunca 🔄. O sistema não distingue "gravei na tentativa anterior" de "duplicata real".

## Testado (detalhes em `CTX-EXP-20261220-post-5a-production-tests`)
- **Leitura:**
  - rascunho: T1–T11 e QA Q0–Q9 (exec. 11730–11884);
  - produção: B1–B3, linha sintética liberada pela Fila publicada (exec. 12743, 12768/12769, 12787).
- **Gemini e gravação:** com erro **simulado** por nó Code numa cópia temporária (C1–C3, exec. 13798–13812): devolução e esgotamento ok.
- **Fotos reais depois da publicação:** 46 (rodada 2) + 43 (rodada 3). Nenhuma nova tentativa nem devolução foi necessária.

## Não testado
- Cota **real** do Gemini ou do Sheets: a mensagem real de erro não foi observada.
- Foto real devolvida e liberada. Não dá para montar o caso: a linha `feito` perde a `mensagem`.
- Duas execuções da mesma foto ao mesmo tempo (vigia de 15 min).

## Atualização 21/12: erro de rede também devolve
- Inventário **`5b017729`**, publicado em 21/12 ~03:20 UTC. Erro de rede ou DNS também conta como temporário, e a devolução passou a valer também para a busca no Drive, a cópia da planilha e o download.
- O `motivo` da devolução mudou para "erro temporário (<etapa>): devolvida à fila (tentativa N)".
- Ver `CTX-PLN-20261221-network-errors-and-ipc`.
- **Desfazer só isso:** republicar a `240cb35b`.
