---
id: CTX-DEC-20261214-global-config-state
type: decision
title: Estado de escola/inventário é global
branch: global
tags: [config-state, school, decision-log]
status: active
confidence: verified
created_at: 2026-12-14
updated_at: 2026-12-14
decided_by: usuário (reconfirmado)
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-config-workflows]
---

# Estado global

## Context
`#1 <cie>` e `#2 <n>` definem escola e inventário atuais.

## Decision
O estado é único para todo o sistema (todos os grupos e técnicos), não por grupo/usuário.

## Rationale
Decisão do usuário, reconfirmada. Motivo não registrado (provável: um técnico por vez numa escola — inferência).

## Consequences
Se alguém trocar a escola, todas as fotos seguintes vão para a nova escola. Ver `CTX-QUE-20261214-config-changed-2341`.

## Não reabrir
Não propor estado por grupo sem novo motivo do usuário.
