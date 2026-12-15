---
id: CTX-NTE-20261214-index-infrastructure
type: note
title: Branch infrastructure — índice
branch: infrastructure
tags: [server, docker, crash]
status: active
created_at: 2026-12-14
updated_at: 2026-12-15
---

# Branch: infrastructure

## Propósito
Servidor do n8n e do Evolution: hospedagem, recursos, queda, reinícios, variáveis.

## Estado atual
n8n no ar. Causa da queda de 14/12 03:06 UTC desconhecida; diagnóstico pendente: `scripts/diag-n8n-crash.sh` (precisa do usuário via SSH, em casa). Nenhuma execução `crashed` entre 14/12 08:03 e 15/12 08:19 BRT.

## Registros
| Id | Assunto |
|---|---|
| CTX-FCT-20261214-n8n-hosting | URL, Cloudflare, acesso SSH, desconhecidos |
| CTX-FCT-20261214-n8n-crash-20261214 | Fatos da queda |
| CTX-ASM-20261214-crash-memory-pressure | Hipótese de OOM (confiança baixa) |
| CTX-PLN-20261214-diagnose-crash | Comandos de diagnóstico |
| CTX-RSK-20261214-restart-kills-executions | Risco de reinício |

## Perguntas abertas
- CTX-QUE-20261214-crash-root-cause
- CTX-QUE-20261214-deployment-method

## Regras
Não reiniciar nem mudar variáveis sem autorização explícita (`AGENTS.md`).

## Relações
- throughput: a queda ocorreu durante o teste da fila manual.
