---
id: CTX-FCT-20261214-whatsapp-groups
type: fact
title: Grupos de WhatsApp do IV
branch: whatsapp
tags: [whatsapp, groups]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-21
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-QUE-20261214-unregistered-group-model]
---

# Grupos

| Grupo | JID | Observação |
|---|---|---|
| Configs | `120363412851426199@g.us` | Comandos `#1`/`#2` |
| Samsung 4 | `120363430109826663@g.us` | |
| M11W 128 | `120363414307608891@g.us` | |
| M11W 64 | `120363434419719856@g.us` | |
| Positivo N1210 | `120363414823917627@g.us` | |
| Positivo N1110 | `120363411366969742@g.us` | |
| Samsung Go | `120363433587189128@g.us` | Desde pelo menos 18/12 tem 4 membros (dois técnicos, o usuário e o bot) e recebe fotos reais: **não é mais só de teste** |
| IV - Educatron's | `120363433329708497@g.us` | Modo `educatron` (16/12) |
| IV - Tablet's | `120363432609299462@g.us` | Modo `serial-tablet` (16/12) |
| IV - Notebook's | `120363435706258737@g.us` | Modo `serial-notebook` (16/12) |
| (não cadastrado) | `120363433596691971@g.us` | Recebeu mensagem de teste; modelo desconhecido |

Os nomes nas tabelas do n8n têm prefixo "IV - " (ex.: "IV - Chromebook Samsung Go"). Como os grupos novos funcionam: `CTX-FCT-20261216-serial-identification-groups`.

## 19/12
Samsung 4 e Samsung Go têm os mesmos 4 membros (dois técnicos, o usuário e o bot). Configs também. Qualquer mensagem de teste nesses grupos é vista pelos técnicos.

## 21/12
- IV - Notebook's tem 4 membros (visto pelo agente de testes, que mandou 3 fotos de teste nele).
