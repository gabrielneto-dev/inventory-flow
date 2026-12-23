---
id: CTX-FCT-20261214-config-workflows
type: fact
title: Workflows de configuração e comandos #1/#2
branch: workflows
tags: [n8n, workflow, config-state, school]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-22
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-DEC-20261214-global-config-state, CTX-FCT-20261214-data-tables, CTX-FCT-20261222-cofigs-command-dedup]
---

# Workflows de configuração

| Workflow | Id | Papel |
|---|---|---|
| IV - Cofigs (grafia original) | `QJo08P73HogrZaTY` | Trata comandos do grupo Configs |
| IV - Config Grupos | `iGUTee0jLkHrE2hQ` | Configuração dos grupos (trigger na aba "Grupos" — não testado) |
| IV - Config Escolas | `DP7SZYDF4rOiAUHX` | Configuração das escolas |

## Comandos (grupo Configs `120363412851426199@g.us`)
- `#1 <cie>` — troca a escola atual.
- `#2 <n> [criar]` — troca o inventário atual; `criar` cria o inventário N.

Estado é global: vale para todos os grupos e técnicos.

## Comando repetido (22/12)
Desde a versão `eccc2368`, o Cofigs ignora um comando cujo id de mensagem já foi visto (tabela `ure - comandos`): ver `CTX-FCT-20261222-cofigs-command-dedup`.
