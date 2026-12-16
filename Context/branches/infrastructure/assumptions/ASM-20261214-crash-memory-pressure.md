---
id: CTX-ASM-20261214-crash-memory-pressure
type: assumption
title: A queda foi por memória/carga das execuções paradas na fila por minutos, não pelo número de fotos em si
branch: infrastructure
tags: [crash, server, queue]
status: answered
confidence: medium
created_at: 2026-12-14
updated_at: 2026-12-15
related: [CTX-FCT-20261214-n8n-crash-20261214, CTX-EXP-20261214-manual-photo-queue, CTX-QUE-20261214-crash-root-cause]
---

# Hipótese: memória/carga acumulada durante a espera na fila

> **Atualização 15/12:** o mecanismo 1 (heap do Node.js esgotado) foi **comprovado** pelos logs do servidor (`CTX-FCT-20261214-n8n-crash-20261214`). O mecanismo 2 está descartado como causa direta (`EXECUTIONS_DATA_SAVE_ON_PROGRESS` não definida). Que o acúmulo de execuções na fila tenha enchido o heap continua sendo inferência.

## Revisão (14/12, após ler as execuções)
A versão original ("~22 execuções segurando base64 esgotaram a RAM") ficou **mais fraca**. Às 02:47, 22 execuções simultâneas **sem fila** seguraram a mesma foto (e ainda o binário e a chamada ao Gemini) por até 36 s, e o n8n não caiu.

## Hipótese atual
O que diferencia o lote que derrubou o servidor é o **tempo**: até 21 execuções vivas por ~3 min, cada uma com o payload base64 na memória e rodando um loop a cada 3 s (consulta à Data Table, nó de código, IF, Wait em processo). O lote de 11 com fila (10 em espera por no máx. ~2 min) não caiu; o de 22 caiu após ~2 min 50 s.

Mecanismos possíveis, nenhum confirmado:
1. Heap do Node.js estourando (OOM do processo) pelo acúmulo de execuções vivas e do runData do loop.
2. Se `EXECUTIONS_DATA_SAVE_ON_PROGRESS` estiver ligado na instância, cada volta do loop regravaria a execução inteira (com o base64) no banco: ~30 gravações/s com 21 execuções em espera.
3. Outra causa coincidente (host, Evolution no mesmo servidor, banco).

## How to validate
Só pelo servidor: `OOMKilled`/`RestartCount`, logs entre 03:00 e 03:10 UTC procurando "JavaScript heap out of memory" ou "Killed", e a variável `EXECUTIONS_DATA_SAVE_ON_PROGRESS` (script `scripts/diag-n8n-crash.sh`).

## Consequence if false
O desenho da fila não seria o culpado; investigar o host.

## Implicação independente da causa
Não criar desenhos em que dezenas de execuções fiquem vivas por minutos segurando a foto. Isso vale também para a fila nativa (execuções enfileiradas podem segurar o payload; não verificado).
