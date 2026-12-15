---
id: CTX-EXP-20261214-manual-photo-queue
type: experiment
title: Fila manual de fotos (Data Table + espera de 3 s) — removida
branch: throughput
tags: [queue, data-table, crash, rate-limit]
status: completed
confidence: medium
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-n8n-crash-20261214, CTX-ASM-20261214-crash-memory-pressure, CTX-DEC-20261214-no-manual-queue, CTX-NTE-20261214-unused-photo-queue-table]
---

# Fila manual de fotos

## Hipótese
Serializar as fotos dentro do IV - Inventário (cada execução registra-se numa Data Table e espera a vez em loop de 3 s) evita os 429.

## Setup
- Data Table `ure - fila fotos` (`rDrNm1asbEYRjvYs`).
- Loop de espera de 3 s em cada execução até chegar sua vez.
- Roteador inalterado (execuções continuam paralelas, mas esperando).

## Resultado
- Testes com 3 execuções simultâneas: funcionou, ~15 s por foto.
- Lote real de **11 fotos** às 03:00 UTC: todas OK, em série, ~2 min no total.
- Lote real de **22 fotos** às 03:03 UTC: 11 concluídas; às ~03:06:37 UTC (00:06 BRT) o n8n caiu (Cloudflare 502) com 11 ainda esperando. Execuções 731 a 751 ficaram `crashed`. Linha do tempo completa: `CTX-FCT-20261214-n8n-crash-20261214`.

## Interpretação
- **Fato**: a queda ocorreu com a fila ativa e um lote grande em espera.
- **Não provado**: que a fila causou a queda. Nenhuma edição do agente coincidiu com a queda (última publicação 15 min antes).
- **Hipótese** (revisada em 14/12): o que pesou foi o tempo de espera — até 21 execuções vivas por ~3 min com a foto na memória e o loop de 3 s. O mesmo número de fotos sem fila não derrubou o servidor (`CTX-ASM-20261214-crash-memory-pressure`).

## Desfecho
Fila removida; Inventário voltou ao estado paralelo estável (`eedce2b8-...`). Tabela ficou sem uso.

## Evitar
Não reimplementar fila com execuções vivas em espera segurando a imagem. Qualquer serialização deve acontecer **antes** de a execução carregar o payload, ou com payload reduzido.
