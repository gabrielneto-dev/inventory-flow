---
id: CTX-QUE-20261214-typing-presence-not-visible
type: question
title: Por que o "digitando" (sendPresence 12 s) não aparece no WhatsApp do usuário?
branch: whatsapp
tags: [presence, evolution-api]
status: open
created_at: 2026-12-14
updated_at: 2026-12-14
resolved_by: null
related: [CTX-FCT-20261214-inventory-workflow]
---

# "Digitando" invisível

## Fato
O nó "Digitando" (sendPresence 12 s, a partir do Filter) existe no IV - Inventário. O usuário relatou que não vê o indicador.

## Hipóteses (não testadas)
- Presença em grupo pode não ser exibida pelo WhatsApp/Evolution como em chat individual.
- O nó pode falhar silenciosamente ou o payload estar errado.

## How to resolve
Ver a saída do nó "Digitando" numa execução (com `nodeNames` + `truncateData:1`) e checar a documentação do Evolution para presença em grupos.
