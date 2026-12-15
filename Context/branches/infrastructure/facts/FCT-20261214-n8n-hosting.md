---
id: CTX-FCT-20261214-n8n-hosting
type: fact
title: Hospedagem do n8n
branch: infrastructure
tags: [server, docker, cloudflare]
status: active
confidence: medium
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-QUE-20261214-deployment-method]
---

# Hospedagem do n8n

- URL: https://n8n.gnslab.com.br, atrás da Cloudflare (a queda apareceu como 502 da Cloudflare).
- n8n self-hosted em container Docker (inferido pelo plano de diagnóstico; não confirmado como foi instalado).
- Modo de execução: regular (não queue mode) — conforme o plano da sessão anterior; não reverificado.
- Evolution API no mesmo ambiente (payload cita `server_url` `http://evolution-api:8080`, rede interna).
- Acesso: `ssh my-server`, alias que existe no computador de casa do usuário. No computador onde rodou a sessão de 14/12 (de manhã) só existe o alias `ure` (usuário `master`), que **não** foi confirmado como o servidor do n8n e não deve ser usado sem confirmação.
- Pela internet: `/healthz` dá 200; `/metrics` dá 404 (métricas desligadas). Uso de memória e uptime só pelo servidor ou pelo painel de hospedagem.
- Desconhecido: docker-compose ou Easypanel (`CTX-QUE-20261214-deployment-method`), RAM disponível, limite de memória do container, versão do n8n.
- Dados binários do n8n ficam em **disco** (`filesystem-v2`, visto em `binaryDataAccess` da exec. 753), não na memória. O base64 em JSON (payload, `DADOS`) continua na memória.
