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
- Fluxo paralelo, sem fila, com ⏳ e nova tentativa em erro de cota. Desde `f11752a1` (15/12 noite) a gravação não perde linhas em lote (comprovado em cópias; falta lote real conferido na planilha).
- Fila manual tentada e removida após queda do servidor (heap do Node esgotado).
- Fotos de 13–14/12: eram teste, nada a reenviar.

## Registros
| Id | Assunto |
|---|---|
| CTX-FCT-20261214-batch-429-analysis | Evidência dos 429 (exec. 610–652) |
| CTX-FCT-20261215-production-results-daee5a4d | Resultado real da versão atual |
| CTX-EXP-20261214-manual-photo-queue | Fila manual: resultado e por que evitar |
| CTX-RES-20261214-n8n-concurrency-limit | Fila nativa; limite ignora sub-workflows |
| CTX-PLN-20261214-throughput-roadmap | Roteiro recomendado (5 passos) |
| CTX-PLN-20261215-fix-concurrent-append | Correção da perda de linhas em lote (feita em `f11752a1`) |
| CTX-DEC-20261215-insert-at-top | Linhas novas entram no topo |
| CTX-PLN-20261214-resend-failed-photos | Fotos a reenviar (cancelado: eram teste) |
| CTX-RES-20261214-evolution-media-download | Baixar foto pelo Evolution (sem base64 no webhook) |
| CTX-PLN-20261214-webhook-without-base64 | Migração para webhook sem base64 (em andamento) |
| CTX-RSK-20261214-batch-photo-loss | Risco de perda de fotos |

## Decisões ativas
- CTX-DEC-20261214-interim-batch-limit — uma foto por vez até conferir um lote real na `f11752a1`
- CTX-DEC-20261215-insert-at-top — gravar no topo
- CTX-DEC-20261214-no-manual-queue — não reativar fila manual

## Perguntas abertas
- CTX-QUE-20261214-wait-for-subworkflow-impact

## Relações
- infrastructure: queda do servidor e diagnóstico.
- google-workspace: cota do Sheets.
- workflows: Roteador/Inventário.

## 18/12
- `CTX-PLN-20261218-overload-protection`: plano em fases (medir → menos peso por foto → fila que não segura a foto → exposição). Candidato, aguarda decisões do usuário.
