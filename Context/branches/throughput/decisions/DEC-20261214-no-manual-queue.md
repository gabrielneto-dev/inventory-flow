---
id: CTX-DEC-20261214-no-manual-queue
type: decision
title: Fila manual removida e não deve ser reativada
branch: throughput
tags: [queue, crash]
status: superseded
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-19
superseded_by: CTX-DEC-20261219-own-photo-queue
decided_by: agente, após a queda (estado mantido pelo usuário)
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-EXP-20261214-manual-photo-queue, CTX-PLN-20261214-throughput-roadmap]
---

# Sem fila manual

> **Substituída em 19/12** por `CTX-DEC-20261219-own-photo-queue` (fila em Data Table que não segura a foto), com OK do usuário.

## Context
A fila manual coincidiu com a queda do n8n (causa não provada).

## Decision
Remover a fila manual e voltar ao fluxo paralelo estável. Quando houver serialização nativa, não reativar a fila manual.

## Rationale
Evitar duas filas concorrentes e o risco de execuções em espera segurando payload base64.

## Options considered
- Manter a fila e investigar → rejeitado pelo risco de nova queda em produção.
- Fila nativa do n8n → plano (passo 3 do roteiro).
