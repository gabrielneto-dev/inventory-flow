# Project State

Last updated: 2026-12-15
Latest checkpoint: `checkpoints/CP-20261215-0946-batch-retry-and-hourglass.md`
Estado do n8n conferido em: 15/12/2026 ~09:46 BRT

## Current objective
Processar lotes grandes de fotos (~22) sem erro de cota e sem derrubar o servidor.

## Working
- Fluxo foto → ⏳ → Gemini → validação → planilha → reação final → foto no Drive, em paralelo, sem fila.
- Produção: IV - Inventário `daee5a4d-476f-4d46-9343-9b9f08c783ea` (⏳ na chegada; nova tentativa em erro de cota; aceita foto com ou sem base64). Rascunho = publicada.
- Em uso real desde 14/12: ~129 fotos, nenhuma execução com falha; fotos uma a uma estão todas na planilha; 4 fotos recuperadas pela nova tentativa do Gemini (`CTX-FCT-20261215-production-results-daee5a4d`).
- Escola atual (15/12 07:30 BRT): 27285 "EE Juvenal Giraldelli", inventário 2. Muda com frequência: conferir no n8n.

## Not proven
- Lote acima de 10 fotos na versão atual.
- Nova tentativa da planilha (leitura e gravação): ainda não disparou.
- Download de foto real sem base64 (o Evolution ainda manda base64).

## Broken / limited
- **CRÍTICO: em lote, ✅ não garante a linha na planilha.** Lote de 10 gravou 2 de 9; lote de 22 gravou 6 de 15 (`CTX-FCT-20261215-sheets-append-race`). Correção **adiada pelo usuário em 15/12** (`CTX-PLN-20261215-fix-concurrent-append`). Até lá: uma foto por vez.
- "Digitando" não aparece para o usuário.
- Sem versão anterior à atual para reverter: o n8n apagou as antigas (`CTX-RSK-20261215-no-workflow-rollback`). Cópias das versões atuais dos 5 workflows do IV em `backups/n8n/` (restauração não testada).

## Blockers
- Causa da queda de 14/12 não provada; depende de acesso ao servidor (`scripts/diag-n8n-crash.sh`, pelo `my-server`, em casa).

## Active decisions
- Estado de escola/inventário global (`CTX-DEC-20261214-global-config-state`).
- Uma foto por vez até corrigir a gravação simultânea (`CTX-DEC-20261214-interim-batch-limit`).
- Fila manual removida, não reativar (`CTX-DEC-20261214-no-manual-queue`).
- Rotação da apikey adiada (`CTX-DEC-20261214-defer-apikey-rotation`).
- Repositório no GitHub público (`CTX-DEC-20261215-public-repository`).

## Open critical questions
- Causa da queda → `CTX-QUE-20261214-crash-root-cause`
- Efeitos de `waitForSubWorkflow:true` + limite 1 → `CTX-QUE-20261214-wait-for-subworkflow-impact`
- Texto enviado depois da foto é ignorado; usuário quer aproveitar. Faltam exemplos → `CTX-QUE-20261215-router-ignored-messages`

## Pending user actions
- Diagnóstico do servidor → `CTX-PLN-20261214-diagnose-crash`
- Desligar "Webhook Base64" no Evolution e mandar 1 foto real → `CTX-PLN-20261214-webhook-without-base64`
- Dizer se os lotes de 13–14/12 eram só teste (planilhas na lixeira) → `CTX-PLN-20261214-resend-failed-photos`
- Opcional: pedir mais cota do Sheets ao Google → `CTX-PLN-20261214-throughput-roadmap`

## Next likely steps
1. **[PENDENTE, quando o usuário pedir]** Corrigir a gravação simultânea (`CTX-PLN-20261215-fix-concurrent-append`); só depois testar lote grande.
2. Aproveitar o texto enviado depois da foto.
3. Com o diagnóstico em mãos, decidir o limite de concorrência nativo.
