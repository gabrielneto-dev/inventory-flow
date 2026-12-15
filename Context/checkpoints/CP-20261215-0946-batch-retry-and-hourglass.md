---
id: CTX-CP-20261215-0946-batch-retry-and-hourglass
type: checkpoint
title: Lotes mais confiáveis — ⏳, nova tentativa em cota e foto sem base64 em produção
branch: global
tags: [rate-limit, crash, execution]
status: active
created_at: 2026-12-15
updated_at: 2026-12-15
related: [CTX-CP-20261214-0720-context-bootstrap]
---

# Session Checkpoint

## Objective
Investigar a queda do n8n sem acesso ao servidor e fazer o envio de várias fotos de uma vez funcionar.

## What changed
IV - Inventário, publicado em três etapas em 14/12 (todas aprovadas pelo usuário):
1. `0fbc39b8` (~07:52 BRT): aceita foto com ou sem base64 no webhook.
2. `2fca7eb0` (só rascunho): nova tentativa em erro de cota.
3. `daee5a4d` (~08:03 BRT): etapa 2 + reação ⏳ na chegada. **É a versão em produção.**

Nada mudou no Evolution, no servidor, no Drive nem nos outros workflows.

## Decisions
- Não usar o alias SSH `ure` (existe no computador desta sessão) sem confirmação de que é o servidor do n8n.

## Discoveries
- A queda ocorreu com a fila manual e 22 fotos; 22 fotos sem fila não derrubaram o servidor. O n8n voltou sozinho em menos de 3 min. Causa ainda não provada.
- Os ⚠️ em lote vinham de `Buscar Existencia` (Sheets, 60 leituras/min) e do Gemini.
- Evolution 2.3.7, público na internet, com o Manager aberto.
- O n8n guarda binários em disco e apaga versões antigas dos workflows.

## Problems solved
- Lote de 10 fotos reais: 9 ✅ e 1 ❌ (serial), sem ⚠️. **Corrigido depois:** só 2 das 9 linhas ficaram na planilha (`CTX-FCT-20261215-sheets-append-race`).
- Gemini indisponível não vira mais ⚠️ direto: 4 fotos recuperadas.

## Failed approaches worth remembering
- Fila com execuções vivas esperando (`CTX-EXP-20261214-manual-photo-queue`).

## Current state
Ver `STATE.md`.

## Open questions
- CTX-QUE-20261214-crash-root-cause
- CTX-QUE-20261214-deployment-method
- CTX-QUE-20261214-wait-for-subworkflow-impact
- CTX-QUE-20261215-router-ignored-messages
- CTX-QUE-20261214-unregistered-group-model
- CTX-QUE-20261214-typing-presence-not-visible

## Next steps
1. Guardar cópia do JSON do IV - Inventário (`CTX-RSK-20261215-no-workflow-rollback`).
2. Usuário, em casa: `scripts/diag-n8n-crash.sh`.
3. Usuário: desligar "Webhook Base64" e testar 1 foto real (`CTX-PLN-20261214-webhook-without-base64`).
4. Testar lote de ~20 fotos na versão atual.

## Files or artifacts affected
- n8n: IV - Inventário (`ZPSEPiNXGXbLJ2FJ`).
- Local: `scripts/diag-n8n-crash.sh`, `AGENTS.md`, `Context/**`.

## Context records created or updated
Criados: CTX-FCT-20261215-production-results-daee5a4d, CTX-RSK-20261215-no-workflow-rollback, CTX-QUE-20261215-router-ignored-messages, CTX-RES-20261214-evolution-media-download, CTX-PLN-20261214-webhook-without-base64, CTX-SRC-20261214-evolution-source-2-3-7. Demais atualizações: ver `updated_at` no catálogo.
