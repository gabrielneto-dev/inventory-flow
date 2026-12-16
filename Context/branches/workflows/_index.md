---
id: CTX-NTE-20261214-index-workflows
type: note
title: Branch workflows — índice
branch: workflows
tags: [n8n, workflow]
status: active
created_at: 2026-12-14
updated_at: 2026-12-16
---

# Branch: workflows

## Propósito
Workflows do n8n que formam o IV, Data Tables, comandos e código de reações.

## Estado atual
Fluxo estável em produção: Roteador → Inventário em paralelo, sem fila. Inventário publicado **`9e92091f`** (16/12): 6 grupos antigos iguais + 3 grupos novos (Tablet's, Notebook's, Educatron's) que identificam o modelo pelo serial/etiqueta/TV-CPU. Config Grupos `0f9583bd`. Os 5 workflows com rascunho = publicada (conferido 16/12 ~03:05 UTC). Versões anteriores só em `backups/n8n/`.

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
| CTX-FCT-20261216-serial-identification-groups | Grupos novos: regras de serial/etiqueta, Educatron, ❓ com link |
| CTX-DEC-20261216-serial-rule-criteria | Critérios das regras (≥75%, >10 casos, Gemini só lê) |
| CTX-PLN-20261216-caption-and-reply-edits | Ideia: legenda e resposta com padrão de emoji (candidato) |

## Decisões ativas
- CTX-DEC-20261214-global-config-state (global)
- CTX-DEC-20261216-serial-rule-criteria

## Perguntas abertas
- CTX-QUE-20261214-wait-for-subworkflow-impact (throughput)
- CTX-QUE-20261214-config-changed-2341 (global)

## Relações
- throughput: mudanças no Roteador para serializar.
- google-workspace: planilhas e pastas que o Inventário usa.
- testing: como testar sem poluir.
