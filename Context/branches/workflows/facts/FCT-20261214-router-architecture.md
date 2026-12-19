---
id: CTX-FCT-20261214-router-architecture
type: fact
title: Arquitetura do IV - Roteador (webhook único e despacho assíncrono)
branch: workflows
tags: [n8n, workflow, sub-workflow]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-19
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-inventory-workflow, CTX-QUE-20261214-wait-for-subworkflow-impact]
valid_from: 2026-12-14
---

# IV - Roteador

- Workflow `IV - Roteador`, id `lliKT21ZjkfrQZiS`, pasta "Inventory Flow" (`vlUtBIYHubp21mPT`).
- Único webhook do sistema: path `invenctory-flow` (grafia original, com "c").
- Responde ao webhook "imediatamente".
- Switch:
  - `remoteJid` == grupo Configs (`120363412851426199@g.us`) → `IV - Cofigs`;
  - `messageType` imageMessage → `IV - Inventário`.
- Chama os sub-workflows com `waitForSubWorkflow:false`.
- **Desde 19/12 (`d1b7b216`)** a saída de imagem não chama mais o Inventário: grava na fila e reage ⏳. O Inventário só é chamado direto no desvio de erro. Detalhes: `CTX-FCT-20261219-own-queue-live`.

## Consequência importante (até 19/12; hoje a fila limita a 3)
Como o despacho é assíncrono, cada foto vira uma execução paralela do Inventário. Isso explica os 429 em lote e faz com que `N8N_CONCURRENCY_PRODUCTION_LIMIT` não serialize nada hoje (ver `CTX-RES-20261214-n8n-concurrency-limit`).
