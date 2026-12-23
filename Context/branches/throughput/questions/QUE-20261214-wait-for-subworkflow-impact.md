---
id: CTX-QUE-20261214-wait-for-subworkflow-impact
type: question
title: O que acontece se o Roteador passar a usar waitForSubWorkflow:true com limite de concorrência 1?
branch: throughput
tags: [concurrency, sub-workflow, evolution-api]
status: resolved
created_at: 2026-12-14
updated_at: 2026-12-23
resolved_by: CTX-DEC-20261219-own-photo-queue
related: [CTX-RES-20261214-n8n-concurrency-limit, CTX-FCT-20261214-router-architecture]
---

# waitForSubWorkflow:true + limite 1

## Question
Mudar o Roteador para esperar o sub-workflow de Inventário (e ligar `N8N_CONCURRENCY_PRODUCTION_LIMIT=1`) é seguro?

## Why this matters
É o caminho para a fila nativa (passo 3 do `CTX-PLN-20261214-throughput-roadmap`).

## O que precisa ser testado antes
a. Como o webhook "responder imediatamente" se comporta quando a execução fica enfileirada.
b. Se o Evolution estoura timeout esperando resposta do webhook.
c. Efeito colateral: comandos do Configs (`#1`/`#2`) passam a esperar atrás das fotos.
d. Se execuções enfileiradas seguram o payload base64 na memória (risco de repetir a queda).

## How to resolve
Testar num ambiente controlado ou com lote pequeno no grupo Samsung Go, com autorização do usuário para reiniciar o n8n.

## 19/12
Perdeu a importância: a fila própria (`CTX-DEC-20261219-own-photo-queue`) limita a concorrência sem mexer nisso. Continua aberta só se um dia for preciso o `queue mode`.

## 23/12: encerrada
Resolvida pela fila própria: não vamos usar `waitForSubWorkflow:true` + limite 1. Reabrir só se um dia for preciso o `queue mode`.
