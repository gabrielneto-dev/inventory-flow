---
id: CTX-FCT-20261214-n8n-hosting
type: fact
title: Hospedagem do n8n
branch: infrastructure
tags: [server, docker, cloudflare]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-15
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-QUE-20261214-deployment-method, CTX-FCT-20261214-n8n-crash-20261214, CTX-PLN-20261215-n8n-memory-headroom]
---

# Hospedagem do n8n

- URL: https://n8n.gnslab.com.br, atrás da Cloudflare (a queda apareceu como 502 da Cloudflare).
- n8n self-hosted via **docker compose**: container `n8n-n8n-1` (`n8nio/n8n:2.49.8`) + `n8n-runners-1`; no mesmo host, Evolution API v2.3.7 (+ postgres e redis), redis compartilhado e cloudflared (conferido em 15/12, `CTX-QUE-20261214-deployment-method`).
- Recursos (15/12): limite de 1 GiB no container do n8n (652 MiB em uso parado); heap do Node no padrão (~550 MB, `NODE_OPTIONS` não definido); host com ~3,8 GB de RAM (~2,4 GB livres). Reinício automático: `unless-stopped`.
- Modo de execução: regular (não queue mode) — conforme o plano da sessão anterior; não reverificado.
- Evolution API no mesmo ambiente (payload cita `server_url` `http://evolution-api:8080`, rede interna).
- Acesso: `ssh my-server`, alias que existe no computador de casa do usuário. No computador onde rodou a sessão de 14/12 (de manhã) só existe o alias `ure` (usuário `master`), que **não** foi confirmado como o servidor do n8n e não deve ser usado sem confirmação.
- Pela internet: `/healthz` dá 200; `/metrics` dá 404 (métricas desligadas). Uso de memória e uptime só pelo servidor ou pelo painel de hospedagem.
- O usuário acessa pelo `ssh my-server` no computador dele, com `sudo`.
- Dados binários do n8n ficam em **disco** (`filesystem-v2`, visto em `binaryDataAccess` da exec. 753), não na memória. O base64 em JSON (payload, `DADOS`) continua na memória.
