---
id: CTX-FCT-20261214-sheets-read-quota
type: fact
title: Cota de leitura do Google Sheets — 60/min por usuário
branch: google-workspace
tags: [google-sheets, rate-limit]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-batch-429-analysis]
valid_from: 2026-12-13
revisit_at: null
---

# Cota do Sheets

- Limite que gerou 429: 60 requisições de leitura por minuto por usuário, projeto GCP `658082523018` (informação vinda das mensagens de erro 429 analisadas).
- Cada foto faz pelo menos uma leitura ("Buscar Existencia") além da escrita.
- Cotas do Google podem mudar; reconferir no console do GCP antes de dimensionar.
