---
id: CTX-QUE-20261214-deployment-method
type: question
title: O n8n roda via docker-compose ou Easypanel?
branch: infrastructure
tags: [server, docker]
status: open
created_at: 2026-12-14
updated_at: 2026-12-14
resolved_by: null
related: [CTX-FCT-20261214-n8n-hosting]
---

# Método de deploy

## Why this matters
Define onde mudar variáveis (`N8N_CONCURRENCY_PRODUCTION_LIMIT`) e limites de memória, e como reiniciar.

## How to resolve
`docker inspect <container n8n> --format '{{json .Config.Labels}}'` e `{{json .Config.Env}}` (mascarando segredos), ou perguntar ao usuário.
