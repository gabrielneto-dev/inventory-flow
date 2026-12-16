---
id: CTX-PLN-20261215-n8n-memory-headroom
type: plan
title: Opções para dar mais folga de memória ao n8n (nada feito)
branch: infrastructure
tags: [server, docker, crash, concurrency]
status: planned
confidence: medium
created_at: 2026-12-15
updated_at: 2026-12-15
related: [CTX-FCT-20261214-n8n-crash-20261214, CTX-FCT-20261214-n8n-hosting, CTX-PLN-20261214-webhook-without-base64, CTX-RES-20261214-n8n-concurrency-limit, CTX-RSK-20261214-restart-kills-executions]
---

# Folga de memória do n8n

A queda de 14/12 foi heap do Node esgotado (~550 MB). Nada abaixo foi feito; todas exigem decisão do usuário.

| Opção | Efeito | Custo |
|---|---|---|
| `NODE_OPTIONS=--max-old-space-size=...` maior e limite do container acima de 1 GiB | Mais heap antes de cair. O host tem ~2,4 GB livres, mas é compartilhado com o Evolution | Editar o compose e recriar o container: **reinicia o n8n** e mata execuções em andamento (`CTX-RSK-20261214-restart-kills-executions`) |
| Webhook sem base64 (`CTX-PLN-20261214-webhook-without-base64`) | Cada execução deixa de carregar a foto inteira no JSON | Ação do usuário no Evolution + 1 foto real de teste |
| Limite de concorrência nativo (`N8N_CONCURRENCY_PRODUCTION_LIMIT`) | Limita execuções simultâneas | Também reinicia; o limite não vale para sub-workflows (`CTX-RES-20261214-n8n-concurrency-limit`) |

Regra: não reiniciar nem mudar variáveis sem autorização explícita, e avisar antes.
