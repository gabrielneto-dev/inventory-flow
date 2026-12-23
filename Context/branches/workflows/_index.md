---
id: CTX-NTE-20261214-index-workflows
type: note
title: Branch workflows — índice
branch: workflows
tags: [n8n, workflow]
status: active
created_at: 2026-12-14
updated_at: 2026-12-22
---

# Branch: workflows

## Propósito
Workflows do n8n que formam o IV, Data Tables, comandos e código de reações.

## Estado atual
**22/12, noite:** Cofigs **`eccc2368`** ignora comando repetido (`CTX-FCT-20261222-cofigs-command-dedup`). Inventário `2e0b5299`, Roteador `8505604a`, Fila `2bf421a7` (5 vagas).

**Desde 22/12:** Inventário **`00187900`**, Roteador **`08bc9c31`**, IV - Edição por Resposta `8f277dc3` (`781Y5g5bWcdQYdA2`) e IV - Alerta de Credenciais `dda7d79b` (`SlC9xfeyhO7m2drq`). A Fila continua `fb592958`. Ver `CTX-FCT-20261222-caption-and-reply-format`.

Desde 21/12: Roteador `d1b7b216` → fila (`ure - log fotos`) → IV - Fila de Fotos `fb592958` (`6RywuICUu6fpKEFa`) → Inventário **`5b017729`** (`CTX-FCT-20261219-own-queue-live`, `CTX-PLN-20261221-network-errors-and-ipc`). Antes, Inventário `9e92091f` (16/12): 6 grupos antigos iguais + 3 grupos novos (Tablet's, Notebook's, Educatron's) que identificam o modelo pelo serial/etiqueta/TV-CPU. Config Grupos `0f9583bd`. Os 5 workflows com rascunho = publicada (conferido 16/12 ~03:05 UTC). Versões anteriores só em `backups/n8n/`.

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
| CTX-FCT-20261219-datatable-node-error-passthrough | Nó Data Table com erro segue pela saída normal: conferir a resposta |
| CTX-FCT-20261222-caption-and-reply-format | Legenda e resposta com duas bolinhas (status + avaliação), em produção desde 22/12 |
| CTX-FCT-20261222-cofigs-command-dedup | Cofigs ignora comando com id já visto (`ure - comandos`) |
| CTX-FCT-20261221-credential-alert | IV - Alerta de Credenciais: a cada 15 min, avisa no Configs |
| CTX-PLN-20261216-caption-and-reply-edits | Plano original da legenda (substituído pelo fato de 22/12) |
| CTX-PLN-20261221-network-errors-and-ipc | Feito (21/12, `5b017729`): erro de rede/DNS devolve à fila + IPC→1PC; testes e arquivos em `scripts/fix-rede-ipc/` |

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
