---
id: CTX-NTE-20261214-index-throughput
type: note
title: Branch throughput — índice
branch: throughput
tags: [rate-limit, queue, concurrency]
status: active
created_at: 2026-12-14
updated_at: 2026-12-22
---

# Branch: throughput

## Propósito
Processar lotes grandes de fotos sem 429 (Sheets/Gemini) e sem derrubar o n8n. **É o problema principal em aberto.**

## Estado atual
- **Desde 19/12: fila própria em produção.** O Roteador grava em `ure - log fotos` e reage ⏳; o IV - Fila de Fotos pega até 5 a cada 10 s desde 22/12 (eram 3) (`CTX-FCT-20261219-own-queue-live`, `CTX-EXP-20261222-queue-five-slots`). Testado com fotos reais e lote de 22 sem perda (`CTX-EXP-20261219-real-batches-via-queue`); webhook sem base64 desde 19/12.
- Fila manual de 14/12 (segurava a foto na memória) tentada e removida após queda do servidor; a fila nova não segura a foto.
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
| CTX-DEC-20261219-own-photo-queue | Fila própria (3 por vez, 10 s, 3 tentativas) — substitui no-manual-queue |
| CTX-FCT-20261219-own-queue-live | Fila em produção: versões, status, testes, não testado |
| CTX-PLN-20261218-overload-protection | Plano de proteção contra sobrecarga (em andamento) |
| CTX-EXP-20261219-real-batches-via-queue | Fotos reais pela fila: 1+1+5+10+22+40, sem perda; pico do n8n 749,5 MiB / 1 GiB; proteção contra cópia duplicada da planilha comprovada |
| CTX-EXP-20261222-queue-five-slots | Fila com 5 vagas (`bca7461e`): 66 fotos reais sem perda, ~12 fotos/min, pico de 657 MiB, sem cota do Sheets (5c adiada) |
| CTX-EXP-20261222-queue-wake-5b | 5b (acordar a Fila + trava): 40 fotos em 2 min 59 s; achou e corrigiu a ⚠️ `planilha_duplicada` em planilha nova; desfeita pelo usuário, correção mantida |
| CTX-FCT-20261220-quota-returns-to-queue | Etapa 5a: cota persistente devolve a foto à fila (`espera`), Fila `fb592958` / Inventário `240cb35b` |

## Decisões ativas
- CTX-DEC-20261215-insert-at-top — gravar no topo
- CTX-DEC-20261219-own-photo-queue — fila própria, 5 vagas desde 22/12 (substituiu `CTX-DEC-20261214-no-manual-queue`)

## Perguntas abertas
- CTX-QUE-20261214-wait-for-subworkflow-impact

## Relações
- infrastructure: queda do servidor e diagnóstico.
- google-workspace: cota do Sheets.
- workflows: Roteador/Inventário.

## 18/12
- `CTX-PLN-20261218-overload-protection`: plano em fases (medir → menos peso por foto → fila que não segura a foto → exposição). Candidato, aguarda decisões do usuário.
