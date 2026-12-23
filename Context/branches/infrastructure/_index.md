---
id: CTX-NTE-20261214-index-infrastructure
type: note
title: Branch infrastructure — índice
branch: infrastructure
tags: [server, docker, crash]
status: active
created_at: 2026-12-14
updated_at: 2026-12-22
---

# Branch: infrastructure

## Propósito
Servidor do n8n e do Evolution: hospedagem, recursos, queda, reinícios, variáveis.

## Estado atual
n8n no ar. Queda de 14/12 03:06 UTC: **heap do Node.js esgotado** (~550 MB, exit 134), comprovado pelo diagnóstico de 15/12. docker compose, n8n 2.49.8, container com 1 GiB. Nenhuma folga extra configurada (`CTX-PLN-20261215-n8n-memory-headroom`). Nenhuma execução `crashed` entre 14/12 08:03 e 15/12 08:19 BRT.

## Registros
| Id | Assunto |
|---|---|
| CTX-FCT-20261214-n8n-hosting | URL, Cloudflare, acesso SSH, stacks em `~/stack/`, checklist de migração para outra máquina |
| CTX-FCT-20261214-n8n-crash-20261214 | Fatos da queda |
| CTX-ASM-20261214-crash-memory-pressure | Hipótese de memória (mecanismo de heap comprovado) |
| CTX-PLN-20261214-diagnose-crash | Comandos de diagnóstico (concluído; `tail -80` do script corta a queda) |
| CTX-PLN-20261215-n8n-memory-headroom | Folga de memória: medida em 23/12 e encerrada sem mudança |
| CTX-RSK-20261214-restart-kills-executions | Risco de reinício |
| CTX-FCT-20261220-docker-dns-after-reboot | Reinício de 20/12: n8n sem DNS externo; desde 22/12 DNS fixo no compose (falta provar num reinício) |

## Perguntas respondidas (15/12)
- CTX-QUE-20261214-crash-root-cause — heap do Node
- CTX-QUE-20261214-deployment-method — docker compose

## Regras
Não reiniciar nem mudar variáveis sem autorização explícita (`AGENTS.md`).

## Relações
- throughput: a queda ocorreu durante o teste da fila manual.
