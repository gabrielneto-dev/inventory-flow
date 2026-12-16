# Project State

Last updated: 2026-12-15
Latest checkpoint: `checkpoints/CP-20261215-2100-top-insert-and-crash-cause.md`
Estado do n8n conferido em: 15/12/2026 ~21:00 BRT

## Current objective
Processar lotes grandes de fotos (~22) sem perder linha e sem derrubar o servidor.

## Working
- Fluxo foto → ⏳ → Gemini → validação → planilha → reação final → foto no Drive, em paralelo, sem fila.
- Produção: IV - Inventário **`f11752a1-8f5b-45c2-9715-235bfe9abe54`** (publicada 15/12 ~20:55 BRT): linha nova no **topo** via `batchUpdate`, nova tentativa que reconfere o serial, mais ⏳ / nova tentativa em cota / foto com ou sem base64. Rascunho = publicada.
- Gravação comprovada em cópias: 22 simultâneas → 22 linhas, nada sobrescrito (`CTX-EXP-20261215-concurrent-write-methods`).
- Escola mais recente (15/12): 49700. Muda com frequência: conferir no n8n.

## Not proven
- `f11752a1` com foto real (nenhuma até 21:00 de 15/12) e lote real conferido **na planilha**.
- Nova tentativa da leitura do Sheets em produção.
- Download de foto real sem base64 (o Evolution ainda manda base64).

## Broken / limited
- Heap do n8n no padrão (~550 MB): lote grande ainda pode derrubar o servidor como em 14/12 (`CTX-FCT-20261214-n8n-crash-20261214`).
- A data da linha nova copia a formatação da linha de baixo; se alguém formatar a linha 2 como texto, a data sai como texto.
- `sheetId` da aba fixo no workflow (993382640); se a aba for recriada, ⚠️.
- "Digitando" não aparece para o usuário.

## Blockers
Nenhum.

## Active decisions
- Linhas novas no topo (`CTX-DEC-20261215-insert-at-top`).
- Uma foto por vez até conferir um lote real na `f11752a1` (`CTX-DEC-20261214-interim-batch-limit`).
- Fila manual removida, não reativar (`CTX-DEC-20261214-no-manual-queue`).
- Estado de escola/inventário global (`CTX-DEC-20261214-global-config-state`).
- Rotação da apikey adiada (`CTX-DEC-20261214-defer-apikey-rotation`).
- Repositório no GitHub público (`CTX-DEC-20261215-public-repository`).

## Open critical questions
- Efeitos de `waitForSubWorkflow:true` + limite 1 → `CTX-QUE-20261214-wait-for-subworkflow-impact`

## Pending user actions
- Mandar para a lixeira as 3 planilhas "TESTE CLAUDE" (interface web do Drive).
- Desligar "Webhook Base64" no Evolution e mandar 1 foto real → `CTX-PLN-20261214-webhook-without-base64`
- Decidir folga de memória do n8n (exige reiniciar) → `CTX-PLN-20261215-n8n-memory-headroom`
- Opcional: pedir mais cota do Sheets ao Google → `CTX-PLN-20261214-throughput-roadmap`

## Next likely steps
1. Conferir as primeiras execuções reais da `f11752a1` e a planilha da escola.
2. Lote real de ~10 fotos conferido na planilha; se ok, liberar lotes.
3. Webhook sem base64 e/ou mais heap para aguentar lote de 22.
