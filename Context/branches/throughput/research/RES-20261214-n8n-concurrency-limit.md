---
id: CTX-RES-20261214-n8n-concurrency-limit
type: research
title: N8N_CONCURRENCY_PRODUCTION_LIMIT como fila nativa — e por que hoje não serializaria nada
branch: throughput
tags: [concurrency, queue, n8n, sub-workflow]
status: active
confidence: medium
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-n8n-docs-concurrency, CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-router-architecture, CTX-QUE-20261214-wait-for-subworkflow-impact, CTX-PLN-20261214-throughput-roadmap]
revisit_at: null
---

# Limite de concorrência nativo do n8n

## Pergunta
Dá para serializar as fotos com o recurso nativo do n8n em vez de fila manual?

## Achados
- Em modo regular, `N8N_CONCURRENCY_PRODUCTION_LIMIT=1` limita execuções de produção simultâneas; as excedentes entram numa fila FIFO nativa.
- Segundo a documentação do n8n, o limite **não conta** execuções de sub-workflows ("integrated").
- O Roteador chama o Inventário com `waitForSubWorkflow:false` → o trabalho pesado roda como sub-workflow → **hoje o limite não serializaria nada**; só o Roteador seria limitado.

## Implicação
Para o limite funcionar seria preciso mudar o Roteador para `waitForSubWorkflow:true` no ramo de Inventário (ver `CTX-QUE-20261214-wait-for-subworkflow-impact`). A variável exige reiniciar o n8n.

## Limitações
- A afirmação sobre sub-workflows veio da leitura da documentação na sessão anterior; a URL e a versão do n8n do servidor não foram reconferidas.
- Não foi testado se execuções enfileiradas seguram o payload em memória (relevante para a hipótese de queda por RAM).
