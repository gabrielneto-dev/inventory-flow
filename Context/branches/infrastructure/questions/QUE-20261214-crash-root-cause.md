---
id: CTX-QUE-20261214-crash-root-cause
type: question
title: Qual foi a causa da queda do n8n às 03:06 UTC de 14/12?
branch: infrastructure
tags: [crash, server]
status: answered
created_at: 2026-12-14
updated_at: 2026-12-15
resolved_by: CTX-FCT-20261214-n8n-crash-20261214
related: [CTX-FCT-20261214-n8n-crash-20261214, CTX-ASM-20261214-crash-memory-pressure, CTX-PLN-20261214-diagnose-crash]
---

# Causa da queda

## Why this matters
Bloqueia a escolha do caminho de serialização (RAM vs. fila nativa) e o tamanho seguro de lote.

## Known options
OOM do container; OOM do host; reinício pelo orquestrador (Easypanel/compose); falha de outro serviço; bug do n8n.

## Resposta (15/12/2026)
Heap do Node.js esgotado (~550 MB, exit 134), não o limite do container. Detalhes em `CTX-FCT-20261214-n8n-crash-20261214`.

## How to resolve
Usuário roda os comandos de `CTX-PLN-20261214-diagnose-crash` e cola a saída (mascarando segredos).
