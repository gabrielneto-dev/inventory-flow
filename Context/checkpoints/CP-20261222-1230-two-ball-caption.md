---
id: CTX-CP-20261222-1230-two-ball-caption
type: checkpoint
title: Legenda, resposta e alerta de credenciais em produção; formato de duas bolinhas testado com foto real
branch: global
tags: [whatsapp, workflow, testing]
status: active
created_at: 2026-12-22
updated_at: 2026-12-22
---

# Session Checkpoint

## Objective
Implementar a legenda da foto, a edição por resposta à foto e o alerta de credencial caída (21/12). Depois, trocar o formato da legenda para duas bolinhas (22/12) e testar com foto real.

## What changed
- 21/12:
  - publicados o Inventário `6360610b` e o Roteador `21bc9ddf`, com a legenda de um emoji + ✏️/📝;
  - novo IV - Edição por Resposta `ada74e6b`;
  - novo IV - Alerta de Credenciais `dda7d79b`.
- 22/12: publicados o Inventário `00187900`, o Roteador `08bc9c31` e a Edição `8f277dc3`, com o formato de duas bolinhas (`CTX-FCT-20261222-caption-and-reply-format`).
- Novas Data Tables: `ure - log edicoes` e `ure - alerta credenciais`.
- Backups em `backups/n8n/`. Código e testes locais em `scripts/legenda-resposta/`.

## Decisions
- Formato do usuário:
  - 1ª bolinha = status (🟢 Disponível, 🔴 Inservível);
  - 2ª = avaliação (🟢 Bom, 🟡 Desgaste natural, 🔴 Mau uso);
  - o texto vai para a descrição.
- Pedido do usuário: legenda só com texto → Disponível / Mau uso.
- Decisões do agente, aceitas sem objeção:
  - uma bolinha muda só o status;
  - 🟡 em 1º, 3+ bolinhas ou cor desconhecida → 👀;
  - resposta só com texto é ignorada;
  - na aba TV, o texto vai para observações.

## Discoveries
- O `read_file_content` do Drive mostra só uma amostra da planilha: exportar CSV para contar linhas ou achar seriais livres.
- No WhatsApp Web, o input de arquivo visível de cara é o de figurinha. Ver o método em `CTX-EXP-20261222-caption-reply-real-test`.

## Problems solved
- Teste real com seriais já gravados deu 🔄. Refeito com seriais livres, todos os casos deram o esperado.

## Current state
- Produção:
  - Inventário `00187900`, Roteador `08bc9c31`, Edição `8f277dc3`, Alerta `dda7d79b`;
  - Fila `fb592958`.
- Config: 27145 / inventário 2, restaurada em 22/12 12:18 BRT. O CIE vale até 23h59 de 22/12.
- Próximo id de teste: `TESTE-CLAUDE-0605`.

## Open questions
Nenhuma nova.

## Next steps
- Ver os técnicos usando a legenda de verdade; conferir `ure - log edicoes` e reações 👀.
- Depois de 28/12: credenciais do Google (`CTX-PLN-20261216-stable-google-auth`). O alerta deve avisar no Configs se caírem.
- Etapas 5b/5c (`CTX-PLN-20261218-overload-protection`).

## Files or artifacts affected
`scripts/legenda-resposta/`, `backups/n8n/` (7 arquivos de 21–22/12), `Context/`.

## Context records created or updated
- Criados:
  - `CTX-FCT-20261222-caption-and-reply-format`;
  - `CTX-FCT-20261221-credential-alert`;
  - `CTX-EXP-20261222-caption-reply-real-test`.
- Atualizados:
  - `CTX-PLN-20261216-caption-and-reply-edits` (superseded);
  - `CTX-FCT-20261214-data-tables`;
  - índices `workflows` e `testing`, MAP, STATE.
