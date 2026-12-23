---
id: CTX-FCT-20261214-data-tables
type: fact
title: Data Tables do n8n usadas pelo IV
branch: workflows
tags: [n8n, data-table, config-state]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-22
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-NTE-20261214-unused-photo-queue-table]
---

# Data Tables (projeto `H1A9jYKkinyNaNG8`)

| Nome | Id | Uso |
|---|---|---|
| ure - config | `RbU23pzBfsKxLW9a` | Configuração (estado atual) |
| ure - config inventory | `hxp6I3ABIGahSyug` | Configuração de inventários |
| ure - escolas | `uqdsRcvmqRGW1MKN` | Cadastro de escolas |
| ure - log fotos | `VWfeiQRe5tdrCzvx` | **Fila e registro de cada foto** (desde 19/12): ver `CTX-FCT-20261219-own-queue-live` |
| ure - fila fotos | `rDrNm1asbEYRjvYs` | **Sem uso** (sobra da fila manual removida) |
| ure - log edicoes | `vUtAfU9R0tn7AYZB` | Uma linha por resposta à foto (desde 21/12): `CTX-FCT-20261222-caption-and-reply-format` |
| ure - comandos | `yvQGIJc2qS6FedLY` | Comandos do Configs já executados (`msg_id`, `comando`), desde 22/12: `CTX-FCT-20261222-cofigs-command-dedup`. A linha de teste `TESTE-CLAUDE-0605` foi apagada em 23/12 |
| ure - fila trava | `xCkDJP5FqzZJFPZ1` | **Apagada em 23/12** a pedido do usuário. Para reaplicar a 5b, recriar (colunas `nome`, `dono`, `ate`) |
| ure - alerta credenciais | `2k4CbUFoPGWIdk2d` | Estado do alerta de credenciais (desde 21/12): `CTX-FCT-20261221-credential-alert` |

Credencial HTTP do Evolution no n8n: "Evolution API", id `vPpkHJMrNH2F463g` (só o id; o valor nunca vai para `Context/`).

## Coluna `identificacao` (16/12)
Acrescentada em `ure - config inventory`: `grupo` | `serial-tablet` | `serial-notebook` | `educatron` (linhas antigas vazias contam como `grupo`). Vem da coluna G IDENTIFICAÇÃO da aba Grupos (Config Grupos `0f9583bd`). Ver `CTX-FCT-20261216-serial-identification-groups`.

## `ure - log fotos` (19/12)
Colunas: msg_id, grupo, execucao, emoji, motivo, serial, cie, doc_id, aba, recebido_em, finalizado_em, duracao_s, status, tentativas, pego_em, pego_por, mensagem, estado. Linhas `TESTE-CLAUDE-*` são testes. Não apagar sem pedido.
