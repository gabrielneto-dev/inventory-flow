---
id: CTX-DEC-20261219-own-photo-queue
type: decision
title: Fila própria de fotos em Data Table (até 3 por vez), sem segurar a foto na memória
branch: throughput
tags: [queue, concurrency, crash, data-table]
status: active
confidence: high
created_at: 2026-12-19
updated_at: 2026-12-22
decided_by: usuário ("Aprovo, pode começar" e "Trocar agora", 19/12)
source_ids: []
related: [CTX-FCT-20261219-own-queue-live, CTX-PLN-20261218-overload-protection, CTX-EXP-20261214-manual-photo-queue, CTX-FCT-20261219-datatable-node-error-passthrough]
supersedes: CTX-DEC-20261214-no-manual-queue
superseded_by: null
---

# Fila própria de fotos

## Context
Sem fila, cada foto virava uma execução paralela do Inventário segurando a foto (base64). Lote grande podia esgotar o heap (queda de 14/12). O limite nativo do n8n não vale para sub-workflows (`CTX-RES-20261214-n8n-concurrency-limit`). O usuário pediu "processo rápido, mas seguro, sem servidor pesado".

## Decision
- O Roteador só grava a foto na tabela `ure - log fotos` (`status = na_fila`) com os dados para baixá-la depois e a escola/inventário do momento, e reage ⏳.
- O workflow **IV - Fila de Fotos** roda a cada **10 s** e mantém no máximo **3** fotos em andamento, mais antigas primeiro.
  - **22/12: passou para 5** por decisão do usuário, depois do teste com 66 fotos reais (Fila `bca7461e`, `CTX-EXP-20261222-queue-five-slots`). Para voltar a 3: republicar a Fila `fb592958`.
- Foto em `processando` há mais de **15 min** volta para a fila. Na **3ª** tentativa vira `falhou` com ⚠️.
- Fila e registro de cada foto ficam na **mesma tabela**.
- O grupo de configuração continua direto, sem fila.

## Rationale
A diferença para a fila manual de 14/12 (`CTX-EXP-20261214-manual-photo-queue`) está em onde a foto espera. Lá, cada foto já estava numa execução viva, com a foto na memória, esperando a vez. Aqui, até chegar a vez, só existe uma linha na tabela (KB). A foto só é baixada do Evolution quando é processada. A fila sobrevive a um reinício do n8n.

## Options considered
- Fila nativa (`N8N_CONCURRENCY_PRODUCTION_LIMIT` + `waitForSubWorkflow:true`): não limita sub-workflows. Exigiria reiniciar e o Roteador seguraria a foto.
- `queue mode` com Redis e worker: mais robusto, mas exige mudar o compose e reiniciar. Fica para depois, se preciso.
- Continuar sem fila: rejeitado pelo risco de queda em lote.

## Consequences
- O resultado chega até ~10 s mais tarde. O ⏳ continua imediato.
- Não criar outra fila nem voltar a chamar o Inventário direto do Roteador (exceto no desvio de erro).
- Volta atrás: republicar Roteador `524ff89c` e despublicar o IV - Fila de Fotos.
