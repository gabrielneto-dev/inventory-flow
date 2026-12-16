---
id: CTX-QUE-20261214-deployment-method
type: question
title: O n8n roda via docker-compose ou Easypanel?
branch: infrastructure
tags: [server, docker]
status: answered
created_at: 2026-12-14
updated_at: 2026-12-15
resolved_by: CTX-FCT-20261214-n8n-hosting
related: [CTX-FCT-20261214-n8n-hosting]
---

# Método de deploy

## Why this matters
Define onde mudar variáveis (`N8N_CONCURRENCY_PRODUCTION_LIMIT`) e limites de memória, e como reiniciar.

## Resposta (15/12/2026)
**docker compose** (labels `com.docker.compose.*` no container `n8n-n8n-1`), imagem `n8nio/n8n:2.49.8`, com o container `n8n-runners-1` ao lado. No mesmo host: Evolution API v2.3.7 (com postgres e redis próprios), um redis compartilhado e o cloudflared. Mudar variável ou limite = editar o compose e recriar o container (reinicia o n8n).

## How to resolve
`docker inspect <container n8n> --format '{{json .Config.Labels}}'` e `{{json .Config.Env}}` (mascarando segredos), ou perguntar ao usuário.
