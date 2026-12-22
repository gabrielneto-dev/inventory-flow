---
id: CTX-CP-20261222-1530-queue-five-slots
type: checkpoint
title: Fila com 5 vagas em produção e testada com 66 fotos reais; 5c adiada
branch: global
tags: [throughput, queue, testing]
status: active
created_at: 2026-12-22
updated_at: 2026-12-22
---

# Session Checkpoint

## Objective
O usuário pediu a etapa 5c, gravar em lote por planilha. Antes, era preciso saber se o Sheets estava perto da cota. Com 3 vagas ele não estava: ~9 pedidos/min contra 60/min. O usuário escolheu medir antes, com a fila em 5 vagas.

## What changed
- Publicada a Fila de Fotos `bca7461e`, que muda só o nó `Vagas`, de 3 para 5.
- Backup em `backups/n8n/IV-Fila-de-Fotos_bca7461e_2026-12-22.json`.

## Decisions
- O usuário decidiu **manter 5 vagas** depois do teste. Para voltar a 3: republicar `fb592958`.
- **5c adiada:** reabrir só se aparecer cota do Sheets.
- O teste com fotos reais foi feito de dia, com autorização explícita do usuário.

## Discoveries
- **Ritmo:** ~12–14 fotos/min com 5 vagas, contra ~9 com 3. A primeira rodada numa planilha nova é lenta, ~35 s por foto.
- **Memória:** pico de 657 MiB, na chegada de 40 webhooks; ~545–557 MiB em repouso.
- **Medir memória sem sudo:** usar `memory.current − inactive_file` do cgroup do container, lendo `/proc/<pid>/cgroup` e `/sys/fs/cgroup/...`. O resultado equivale ao `docker stats`.
- **Gemini:** 2 respostas 503 em 66 fotos, as duas resolvidas pela espera automática.
- **Gargalo (inferência):** a batida de 10 s da fila deixa as vagas paradas. É isso que a 5b reduziria.

## Problems solved
Nenhum problema novo.

## Current state
- **Produção:**
  - Inventário `00187900`;
  - Roteador `08bc9c31`;
  - Edição `8f277dc3`;
  - Alerta `dda7d79b`;
  - **Fila `bca7461e`**.
- **Configuração:** 27145 / inventário 2, restaurada em 22/12 às 15:27 BRT.
- **Próximo id de teste:** `TESTE-CLAUDE-0605` (não usado hoje).

## Open questions
Nenhuma nova.

## Next steps
- Etapa 5b: o Roteador acorda o processador (`CTX-PLN-20261218-overload-protection`).
- Depois de 28/12: conferir as credenciais do Google.

## Files or artifacts affected
- `backups/n8n/IV-Fila-de-Fotos_bca7461e_2026-12-22.json`
- `.claude/agents/iv-testador.md`
- `Context/`

## Context records created or updated
- **Criado:** `CTX-EXP-20261222-queue-five-slots`.
- **Atualizados:**
  - `CTX-PLN-20261218-overload-protection`;
  - `CTX-DEC-20261219-own-photo-queue`;
  - `CTX-FCT-20261219-own-queue-live`;
  - o índice `throughput`;
  - `STATE`.
