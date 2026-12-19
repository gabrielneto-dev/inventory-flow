---
id: CTX-DEC-20261214-interim-batch-limit
type: decision
title: Provisório — enviar no máximo ~8 fotos por vez
branch: throughput
tags: [rate-limit, inventory]
status: completed
confidence: medium
created_at: 2026-12-14
updated_at: 2026-12-19
decided_by: orientação do agente ao usuário (aceite do usuário não registrado)
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-batch-429-analysis, CTX-PLN-20261214-throughput-roadmap]
valid_until: até a serialização nativa ou retry para 429 estar em produção
---

# Lotes de no máximo ~8 fotos

## Context
Sem fila, ~22 fotos simultâneas geram 429; a fila manual foi removida após a queda.

## Decision
Orientação operacional: enviar no máximo ~8 fotos por vez.

## Rationale
Reduz o pico de leituras no Sheets. O número 8 é estimativa, **não medido**.

## Atualização (15/12)
Com a `daee5a4d`, um lote real de 10 fotos passou sem ⚠️ nem nova tentativa. **Correção:** as reações saíram certas, mas 7 das 9 linhas se perderam (`CTX-FCT-20261215-sheets-append-race`). Até corrigir, mandar **uma foto por vez**, esperando a reação final. O lote de 22 sem nova tentativa deu 6 ⚠️.

## Atualização (15/12, noite)
Gravação simultânea corrigida em `f11752a1` (testada em cópias com 22 simultâneas). A orientação "uma foto por vez" pode cair **depois** que um lote real de ~10 fotos for conferido na planilha da escola. Até lá, manter.

## Orientação dada ao usuário (15/12, ~21:30 BRT)
"4 a 5 fotos" foi só o tamanho do primeiro teste, não um limite. Subir aos poucos, conferindo a planilha a cada lote: 5 → 10 → 20–22. Parar no tamanho em que aparecer foto parada em ⏳ (sinal de queda) ou ⚠️ em sequência. O limite real com a `f11752a1` não foi medido: o risco que sobra é a memória do n8n (`CTX-PLN-20261215-n8n-memory-headroom`).

## Consequences
Atrito para o técnico. Deve ser substituída quando o roteiro de throughput for concluído.

## 19/12: concluída
Lotes crescentes feitos pela fila (5 → 10 → 22) e conferidos na planilha: `CTX-EXP-20261219-real-batches-via-queue`. A fila limita a 3 por vez; não há mais limite manual de envio.
