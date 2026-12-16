---
id: CTX-FCT-20261214-gemini-extraction
type: fact
title: Gemini extrai o serial da foto e também sofre 429 em lote
branch: google-workspace
tags: [gemini, serial-number, rate-limit]
status: active
confidence: medium
created_at: 2026-12-14
updated_at: 2026-12-16
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-batch-429-analysis, CTX-FCT-20261214-reaction-emojis]
---

# Gemini

- Usado no IV - Inventário para extrair o número de série da foto (saída JSON; JSON inválido → 📷).
- Em lotes de ~22 fotos também devolve 429.
- Não registrado: modelo exato, limite de RPM/RPD e qual credencial/projeto.

## Desde 16/12 (`b8451772`+)
O prompt depende do modo do grupo: `grupo` (original), `serial-tablet`, `serial-notebook` (+ `modelo_etiqueta`), `educatron` (+ `dispositivo` TV/CPU). O Gemini só lê; a escolha do modelo é do código → `CTX-FCT-20261216-serial-identification-groups`. Falha conhecida: uma TV classificada como CPU (exec. 1528).
