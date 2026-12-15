---
id: CTX-NTE-20261214-index-throughput
type: note
title: Branch throughput — índice
branch: throughput
tags: [rate-limit, queue, concurrency]
status: active
created_at: 2026-12-14
updated_at: 2026-12-15
---

# Branch: throughput

## Propósito
Processar lotes grandes de fotos sem 429 (Sheets/Gemini) e sem derrubar o n8n. **É o problema principal em aberto.**

## Estado atual
- Fluxo paralelo, sem fila, com ⏳ e nova tentativa em erro de cota (`daee5a4d`). **Lotes perdem linhas na planilha mesmo com ✅** (`CTX-FCT-20261215-sheets-append-race`): correção pendente, adiada pelo usuário.
- Fila manual tentada e removida após queda do servidor (causa não provada).
- Fotos de 13–14/12 sem registro: ver `CTX-PLN-20261214-resend-failed-photos`.

## Registros
| Id | Assunto |
|---|---|
| CTX-FCT-20261214-batch-429-analysis | Evidência dos 429 (exec. 610–652) |
| CTX-FCT-20261215-production-results-daee5a4d | Resultado real da versão atual |
| CTX-EXP-20261214-manual-photo-queue | Fila manual: resultado e por que evitar |
| CTX-RES-20261214-n8n-concurrency-limit | Fila nativa; limite ignora sub-workflows |
| CTX-PLN-20261214-throughput-roadmap | Roteiro recomendado (5 passos) |
| CTX-PLN-20261215-fix-concurrent-append | **PENDENTE**: corrigir perda de linhas em lote |
| CTX-PLN-20261214-resend-failed-photos | Fotos a reenviar |
| CTX-RES-20261214-evolution-media-download | Baixar foto pelo Evolution (sem base64 no webhook) |
| CTX-PLN-20261214-webhook-without-base64 | Migração para webhook sem base64 (em andamento) |
| CTX-RSK-20261214-batch-photo-loss | Risco de perda de fotos |

## Decisões ativas
- CTX-DEC-20261214-interim-batch-limit — uma foto por vez até corrigir a gravação
- CTX-DEC-20261214-no-manual-queue — não reativar fila manual

## Perguntas abertas
- CTX-QUE-20261214-wait-for-subworkflow-impact
- CTX-QUE-20261214-crash-root-cause (infrastructure)

## Relações
- infrastructure: queda do servidor e diagnóstico.
- google-workspace: cota do Sheets.
- workflows: Roteador/Inventário.
