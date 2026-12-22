---
id: CTX-FCT-20261214-n8n-hosting
type: fact
title: Hospedagem do n8n
branch: infrastructure
tags: [server, docker, cloudflare]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-22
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

## `docker stats` em 19/12 (~17:15 BRT, parado, ~30 min depois de um lote de 22 fotos)
Rodado pelo usuário no servidor (`sudo` pede senha; o agente não tem).

| Container | Uso / limite |
|---|---|
| n8n-n8n-1 | 676 MiB / 1 GiB (66%) |
| n8n-runners-1 | 105 MiB / 512 MiB |
| evolution-evolution-api-1 | 325 MiB / 1 GiB |
| evolution-postgres-1 | 60 MiB / 512 MiB |
| evolution-redis-1 | 13 MiB / 192 MiB |
| redis-redis-shared-1 | 15 MiB / 320 MiB |
| cloudflared-cloudflared-1 | 33 MiB / 128 MiB |

- CPU de todos os containers abaixo de 1%.
- **n8n parado:** 652 MiB em 15/12 → 676 MiB em 19/12, processo no ar desde ~14/12. Cresceu pouco em 4 dias, então vazamento grande é improvável (inferência).
- **Pico do processo n8n:** ~790 MB (`VmHWM`), lido por `/proc` via `ssh my-server`, sem sudo.
- **Folga parado:** ~350 MiB até o limite de 1 GiB. Passar do limite faz o Docker matar o container.

## Durante um lote (19/12, 40 fotos pela fila)
- Medido com `docker stats` em loop: o n8n ficou entre 690 e 750 MiB, com **pico de 749,5 MiB de 1 GiB**.
- Em repouso, a mesma noite oscilou entre 673 e 705 MiB.
- Detalhes: `CTX-EXP-20261219-real-batches-via-queue`.

## Arquivos das stacks (conferido em 22/12, só leitura, sem abrir valores)
- Em `~/stack/` do usuário `servidor`, uma pasta por stack, cada uma com `compose.yml` e `.env` (permissão 600): `n8n`, `evolution`, `cloudflared`, `redis`. Em `n8n/` há também o `compose.original.yml` do instalador (`get-n8n.sh`).
- As stacks se falam pela rede Docker externa **`edge`**.
- **Variáveis por stack (só nomes):**
  - `n8n/.env`: `N8N_VERSION`, `N8N_ENCRYPTION_KEY`, `N8N_RUNNERS_*` (inclui `N8N_RUNNERS_AUTH_TOKEN`), `GENERIC_TIMEZONE`, `TZ`, `EXECUTIONS_DATA_*`, `N8N_SECURE_COOKIE`, `N8N_PROXY_HOPS`, `N8N_EDITOR_BASE_URL`, `N8N_WEBHOOK_URL`, `BIND_IP`;
  - `evolution/.env`: `EVOLUTION_VERSION`, `POSTGRES_PASSWORD`, `AUTHENTICATION_API_KEY`, `BIND_IP`;
  - `cloudflared/.env`: `CLOUDFLARED_VERSION`, `TUNNEL_TOKEN`;
  - `redis/.env`: `REDIS_VERSION`, `REDIS_PASSWORD`.
- **Desde 22/12:** o IP de rede local das portas (n8n 5678, Evolution 8080) e o `SERVER_URL` do Evolution vêm de `BIND_IP` (hoje `192.168.0.2`); sem ele o compose não sobe, de propósito (evita abrir as portas em todas as interfaces). DNS fixo nos serviços que acessam a internet (`CTX-FCT-20261220-docker-dns-after-reboot`). Cópias `.bak-20261222-dns` ao lado dos arquivos.
- `docker compose config` roda sem sudo (só valida). `docker inspect`/`stats` precisam de sudo.

## Migração para outra máquina (checklist, 22/12)
O usuário quer reaproveitar os mesmos compose no servidor novo. Copiar só compose + `.env` **não basta**:
1. Copiar a pasta `~/stack/` inteira (4 stacks).
2. **Dados do n8n:** workflows, credenciais, Data Tables e execuções ficam no volume `n8n-data`. Copiar o volume (com o n8n parado) ou exportar/importar.
3. **`N8N_ENCRYPTION_KEY`** igual à atual, senão as credenciais não abrem.
4. **WhatsApp:** a sessão fica nos volumes do Evolution (`evolution-pgdata`, `evolution-instances`). Sem eles, parear de novo pelo QR.
5. **Túnel:** com o mesmo `TUNNEL_TOKEN`, desligar o cloudflared de casa **antes** de ligar o novo; com os dois ligados a Cloudflare divide o tráfego. O túnel só faz conexão de saída, então funciona num servidor sem acesso vindo da internet.
6. Na máquina nova: `docker network create edge`; ajustar `BIND_IP`; se a rede bloquear DNS externo, preencher `DNS_1`/`DNS_2`.
7. Redis compartilhado: conferir se algo além do Evolution depende dele antes de migrar.

