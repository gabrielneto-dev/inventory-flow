---
id: CTX-FCT-20261214-data-tables
type: fact
title: Data Tables do n8n usadas pelo IV
branch: workflows
tags: [n8n, data-table, config-state]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-16
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-NTE-20261214-unused-photo-queue-table]
---

# Data Tables (projeto `H1A9jYKkinyNaNG8`)

| Nome | Id | Uso |
|---|---|---|
| ure - config | `RbU23pzBfsKxLW9a` | Configuração (estado atual) |
| ure - config inventory | `hxp6I3ABIGahSyug` | Configuração de inventários |
| ure - escolas | `uqdsRcvmqRGW1MKN` | Cadastro de escolas |
| ure - fila fotos | `rDrNm1asbEYRjvYs` | **Sem uso** (sobra da fila manual removida) |

Credencial HTTP do Evolution no n8n: "Evolution API", id `vPpkHJMrNH2F463g` (só o id; o valor nunca vai para `Context/`).

## Coluna `identificacao` (16/12)
Acrescentada em `ure - config inventory`: `grupo` | `serial-tablet` | `serial-notebook` | `educatron` (linhas antigas vazias contam como `grupo`). Vem da coluna G IDENTIFICAÇÃO da aba Grupos (Config Grupos `0f9583bd`). Ver `CTX-FCT-20261216-serial-identification-groups`.
