---
id: CTX-CP-20261222-1830-cofigs-command-dedup
type: checkpoint
title: Cofigs ignora comando repetido (eccc2368, tabela ure - comandos)
branch: global
tags: [workflow, config-state, data-table, testing]
status: active
created_at: 2026-12-22
updated_at: 2026-12-22
---

# Session Checkpoint

## Objective
Fazer o Cofigs parar de responder duas vezes quando o Evolution entrega o mesmo comando duas vezes (pendência aberta desde 20/12).

## What changed
- Data Table nova `ure - comandos` (`yvQGIJc2qS6FedLY`): `msg_id`, `comando`.
- Cofigs publicado **`eccc2368`** (antes `2479a993`): nós `Comando: Já Visto?` → `Comando Novo?` → `Comando: Registrar` → `Comando` entre o Parser e o fluxo antigo.
- Workflow de teste `m94CXQtn45VsJxkD` renomeado e reaproveitado para disparar o Cofigs com payload falso.
- Cópia `backups/n8n/IV-Cofigs_eccc2368_2026-12-22.json`, com o número do bot mascarado.

## Decisions
- Em erro da tabela, o comando passa (fail-open), para não travar o Configs.

## Discoveries
- Nenhuma nova sobre o n8n.

## Problems solved
- Resposta dupla do Cofigs a comando reentregue (com o mesmo id).

## Current state
- Testado no rascunho: exec. 30006 (registra e segue) e 30010 (repetido para). Rascunho = publicada, conferido ~18:30 BRT.
- Outros workflows sem mudança desde `CTX-CP-20261222-1800-5b-tested-and-reverted`.

## Open questions
- Dados de contato em arquivos antigos do repositório: o usuário ainda não decidiu se tira.

## Next steps
- `#2 2` no Configs: confirma o WhatsApp e testa o Cofigs novo em produção.
- Apagar sobras de teste só com pedido.

## Files or artifacts affected
- n8n: Cofigs `QJo08P73HogrZaTY`, Data Table `ure - comandos`, workflow de teste `m94CXQtn45VsJxkD`.
- `backups/n8n/IV-Cofigs_eccc2368_2026-12-22.json`, `Context/`.

## Context records created or updated
- **Criado:** `CTX-FCT-20261222-cofigs-command-dedup`.
- **Atualizados:** `CTX-FCT-20261214-config-workflows`, `CTX-FCT-20261214-data-tables`, índice `workflows`, `STATE`, catálogo.
