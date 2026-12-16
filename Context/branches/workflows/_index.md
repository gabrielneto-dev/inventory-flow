---
id: CTX-NTE-20261214-index-workflows
type: note
title: Branch workflows — índice
branch: workflows
tags: [n8n, workflow]
status: active
created_at: 2026-12-14
updated_at: 2026-12-15
---

# Branch: workflows

## Propósito
Workflows do n8n que formam o IV, Data Tables, comandos e código de reações.

## Estado atual
Fluxo estável em produção: Roteador → Inventário em paralelo, sem fila. Inventário publicado `f11752a1` (15/12 noite: gravação no topo via `batchUpdate`, nova tentativa que reconfere o serial; mantém ⏳, nova tentativa em erro de cota, foto sem base64). Anterior `daee5a4d` só em `backups/n8n/`.

## Conceitos centrais
- Webhook único no Roteador; sub-workflows chamados com `waitForSubWorkflow:false`.
- Estado global de escola/inventário (`#1`, `#2`).
- Manual = rascunho; produção = versão publicada.

## Registros
| Id | Assunto |
|---|---|
| CTX-FCT-20261214-router-architecture | Roteador, Switch, despacho assíncrono |
| CTX-FCT-20261214-inventory-workflow | Etapas do Inventário, versão publicada |
| CTX-FCT-20261214-config-workflows | Cofigs, Config Grupos/Escolas, comandos |
| CTX-FCT-20261214-data-tables | Data Tables e id da credencial Evolution |
| CTX-FCT-20261214-reaction-emojis | Tabela de emojis |
| CTX-NTE-20261214-unused-photo-queue-table | Tabela da fila sem uso |
| CTX-RSK-20261215-no-workflow-rollback | n8n apaga versões antigas |

## Decisões ativas
- CTX-DEC-20261214-global-config-state (global)

## Perguntas abertas
- CTX-QUE-20261214-wait-for-subworkflow-impact (throughput)
- CTX-QUE-20261214-config-changed-2341 (global)

## Relações
- throughput: mudanças no Roteador para serializar.
- google-workspace: planilhas e pastas que o Inventário usa.
- testing: como testar sem poluir.
