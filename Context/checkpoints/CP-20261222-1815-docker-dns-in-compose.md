---
id: CTX-CP-20261222-1815-docker-dns-in-compose
type: checkpoint
title: DNS dos containers fixado no compose do servidor de casa; compose pronto para outra máquina
branch: global
tags: [infrastructure, docker, dns]
status: active
created_at: 2026-12-22
updated_at: 2026-12-22
---

# Session Checkpoint

## Objective
Corrigir de vez o DNS dos containers depois de um reinício do servidor (`CTX-FCT-20261220-docker-dns-after-reboot`), de um jeito que vá junto para o servidor novo.

## What changed
- Em `~/stack/` do servidor de casa:
  - `dns:` (`${DNS_1:-1.1.1.1}`, `${DNS_2:-8.8.8.8}`) em `n8n`, `runners`, `evolution-api` e `cloudflared`;
  - IP fixo `192.168.0.2` trocado por `${BIND_IP:?...}` nas portas e no `SERVER_URL` do Evolution; `BIND_IP=192.168.0.2` adicionado aos `.env` do n8n e do Evolution;
  - cópias `.bak-20261222-dns` dos arquivos alterados.
- O usuário recriou os containers (`sudo docker compose up -d`) às ~17:58 BRT.

## Decisions
- DNS no compose, não no `daemon.json`: um compose só, reaproveitado no servidor novo (usuário).

## Discoveries
- Stacks, rede `edge` e nomes das variáveis: `CTX-FCT-20261214-n8n-hosting`.
- Copiar compose + `.env` não migra o n8n nem o WhatsApp: os dados estão nos volumes. Checklist no mesmo registro.

## Problems solved
- DNS dos containers dependente do `resolv.conf` do host no boot (inferência; falta provar num reinício).

## Current state
- Os 4 containers com `[1.1.1.1 8.8.8.8]`; Google ok no Alerta de Credenciais (exec. 29941); túnel e Evolution respondem.
- Workflows sem mudança desde `CTX-CP-20261222-1800-5b-tested-and-reverted`.

## Open questions
Nenhuma.

## Next steps
- Confirmar a conexão do WhatsApp com uma mensagem real (ex.: `#2 2` no Configs).
- No próximo reinício do servidor, conferir se o n8n resolve nomes externos sem intervenção.

## Files or artifacts affected
- Servidor: `~/stack/{n8n,evolution,cloudflared}/compose.yml`, `~/stack/{n8n,evolution}/.env`.
- `Context/`

## Context records created or updated
- **Atualizados:** `CTX-FCT-20261220-docker-dns-after-reboot`, `CTX-FCT-20261214-n8n-hosting`, índice `infrastructure`, `STATE`, catálogo.
