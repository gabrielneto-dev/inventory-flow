---
id: CTX-FCT-20261222-cofigs-command-dedup
type: fact
title: Cofigs ignora comando repetido (mesmo id de mensagem), desde 22/12
branch: workflows
tags: [n8n, workflow, config-state, data-table, evolution-api]
status: active
confidence: high
created_at: 2026-12-22
updated_at: 2026-12-22
related: [CTX-FCT-20261214-config-workflows, CTX-FCT-20261214-data-tables, CTX-FCT-20261219-datatable-node-error-passthrough]
---

# Cofigs ignora comando repetido

## Problema
O Evolution às vezes entrega a mesma mensagem duas vezes, com o mesmo id (visto em 20/12, ~4,5 min depois, durante a queda de rede). O Cofigs executava e respondia o comando duas vezes.

## Como ficou (Cofigs `QJo08P73HogrZaTY`, publicada **`eccc2368`**, rascunho = publicada)
Entre o `Parser` e o resto do fluxo (`If` e `Digitando`):

1. `Comando: Já Visto?` — busca o `id_message` do Parser na Data Table **`ure - comandos`** (`yvQGIJc2qS6FedLY`), limite 1.
2. `Comando Novo?` — verdadeiro se não achou linha (ou se a mensagem não tem id).
   - **Novo:** `Comando: Registrar` grava `msg_id` + `comando` (`/menu` ou `#<opção> <valor> <resto>`), e o nó `Comando` devolve os dados do Parser para o fluxo antigo.
   - **Repetido:** termina sem resposta e sem "digitando".
- Só comandos reconhecidos chegam aqui: o Parser não devolve nada para outras mensagens, então a tabela não cresce com conversa.
- Erro na tabela deixa o comando passar (mesmo comportamento de antes). Os dois nós de tabela têm `alwaysOutputData` + `continueRegularOutput`.
- A checagem não é atômica: duas cópias no mesmo segundo ainda passariam as duas.

## Testes (22/12, rascunho, grupo e instância falsos, workflow `m94CXQtn45VsJxkD`)
- Exec. 30006 (1ª entrega, id `TESTE-CLAUDE-0605`, `/menu`): registrou (linha id 1) e seguiu até o envio do menu (404 esperado: instância falsa).
- Exec. 30010 (mesmo id de novo): parou no `Comando Novo?`, sem resposta.
- **Produção (22/12, 23h43, `#2 2` no Configs):** o Evolution entregou a mesma mensagem duas vezes, com 9 s de diferença. Exec. 31989 registrou (linha id 2) e respondeu; exec. 31992 achou a linha e parou no `Comando Novo?`. No grupo apareceu uma resposta só.
- **Não testado:** tabela falhando de verdade; duas cópias no mesmo segundo.

## Desfazer
Republicar o Cofigs `2479a993` (a tabela pode ficar; fica sem uso). Cópias em `backups/n8n/IV-Cofigs_2479a993_2026-12-14.json` e `IV-Cofigs_eccc2368_2026-12-22.json` (nesta, o número e o LID do bot estão trocados por `<NUMERO_DO_BOT>` e `<LID_DO_BOT>`).
