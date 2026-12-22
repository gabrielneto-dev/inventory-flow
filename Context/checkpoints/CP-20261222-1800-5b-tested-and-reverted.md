---
id: CTX-CP-20261222-1800-5b-tested-and-reverted
type: checkpoint
title: 5b testada com fotos reais e desfeita; correção da planilha duplicada em produção
branch: global
tags: [throughput, queue, testing]
status: active
created_at: 2026-12-22
updated_at: 2026-12-22
---

# Session Checkpoint

## Objective
Etapa 5b: acordar a Fila quando a foto chega e quando termina, com trava para não passar de 5 vagas.

## What changed
- Publicadas e testadas: Fila `4b4fac9b`, Roteador `613e4a77`, Inventário `b58e1177` e depois `7894baf9` (com a correção).
- **Desfeito a pedido do usuário.** Produção agora:
  - Roteador `8505604a` (= `08bc9c31`);
  - Fila `2bf421a7` (= `bca7461e`);
  - Inventário `2e0b5299` (= `00187900` + correção do `Resolver Planilha`).
- Nova Data Table `ure - fila trava` (`xCkDJP5FqzZJFPZ1`), sem uso depois da reversão.
- Backups novos em `backups/n8n/`: Fila `4b4fac9b`, Roteador `613e4a77`, Inventário `b58e1177`, `7894baf9` e `2e0b5299`. A cópia `2e0b5299` foi montada localmente (`7894baf9` sem os 2 nós da 5b), não exportada do n8n.

## Decisions
- O usuário desfez a 5b (motivo não declarado) e a correção da planilha duplicada ficou.
- Testes com foto real de dia, com autorização explícita do usuário.

## Discoveries
- 5b: lote de 40 em 2 min 59 s (contra 4 min 12 s sem ela); 1ª foto pega em <1 s; pico de 712–776 MiB.
- Bug real: fotos simultâneas numa escola sem planilha davam ⚠️ `planilha_duplicada` enquanto as cópias extras iam para a lixeira. Corrigido.
- Primeiro 429 do Gemini; DNS `EAI_AGAIN` durante a rajada (hipótese: a rajada expõe o DNS do Docker).
- Configurações do workflow valem na produção na hora, mesmo no rascunho.
- Detalhes: `CTX-EXP-20261222-queue-wake-5b`.

## Problems solved
- ⚠️ `planilha_duplicada` em planilha recém-criada (Inventário `2e0b5299`).

## Current state
- Produção: Inventário `2e0b5299`, Roteador `8505604a`, Fila `2bf421a7`, Edição `8f277dc3`, Alerta `dda7d79b`. Rascunho = publicada.
- Configuração: 27145 / inventário 2, restaurada às 17:45 BRT e conferida.
- Próximo id de teste: `TESTE-CLAUDE-0605`.

## Open questions
- Por que o usuário desfez a 5b, e se quer reaplicá-la mais tarde.

## Next steps
- Depois de 28/12: conferir as credenciais do Google.
- Opcional: apagar `ure - fila trava` e os 2 workflows `TESTE CLAUDE - …` (só com pedido).

## Files or artifacts affected
- `backups/n8n/` (5 cópias novas)
- `AGENTS.md`, `.claude/agents/iv-testador.md`
- `Context/`

## Context records created or updated
- **Criado:** `CTX-EXP-20261222-queue-wake-5b`.
- **Atualizados:** `CTX-PLN-20261218-overload-protection`, `CTX-FCT-20261219-own-queue-live`, índice `throughput`, `STATE`, catálogo.
