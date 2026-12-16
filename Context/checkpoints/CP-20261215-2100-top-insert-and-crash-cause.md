---
id: CTX-CP-20261215-2100-top-insert-and-crash-cause
type: checkpoint
title: Gravação no topo sem perda de linhas (f11752a1) e causa da queda comprovada
branch: global
tags: [google-sheets, inventory, crash, testing]
status: active
created_at: 2026-12-15
updated_at: 2026-12-15
---

# Session Checkpoint

## Objective
Entender o que faltava, provar a causa da queda de 14/12 e corrigir a perda de linhas quando várias fotos gravam juntas.

## What changed
- IV - Inventário publicado **`f11752a1-8f5b-45c2-9715-235bfe9abe54`** (~20:55 BRT, com aprovação do usuário). Antes: `daee5a4d`. Cópias das duas em `backups/n8n/`.
  - `Inserir na Planilha` virou HTTP `batchUpdate` (`insertDimension` + `pasteData`) na linha 2, com fórmulas T/U; novo nó `Montar Linha`.
  - `Esperar Gravação` agora volta para `Formato Planilha` (reconfere o serial); `Message reaction` dá ✅/👀 se a linha desta foto já entrou.
  - Regex de erro temporário da gravação ampliada (ECONNABORTED, aborted, 500/502/504).
- Workflow temporário `YHgubMs7kIbyHKTk` ("IV - TESTE gravação simultânea") criado, desativado e **arquivado**.
- Três planilhas "TESTE CLAUDE" na pasta do modelo (podem ir para a lixeira pela interface web).

## Decisions
- Linhas novas no topo (`CTX-DEC-20261215-insert-at-top`), escolha do usuário.
- O texto da tarja continua indo para DESCRIÇÃO; o usuário gosta do formato e não quer mudar.

## Discoveries
- Queda de 14/12: heap do Node.js esgotado (~550 MB, exit 134), não o limite do container (`CTX-FCT-20261214-n8n-crash-20261214`). Deploy via docker compose.
- `useAppend`, `values.append` OVERWRITE e INSERT_ROWS não servem; só `insertDimension`+`pasteData` (`CTX-EXP-20261215-concurrent-write-methods`).
- `sheetId` 993382640 igual no modelo e nas 5 planilhas de escola.
- O Google às vezes grava mesmo devolvendo tempo esgotado.
- A mensagem que chega segundos depois da foto não é texto (provável versão HD da foto).

## Problems solved
- Perda silenciosa de linhas em lote (corrigido, comprovado em cópias).
- Duplicação possível na nova tentativa da gravação.
- Texto começando com aspas quebrava a linha no `pasteData`.

## Failed approaches worth remembering
- Ler `ExitCode` do `docker inspect` para julgar a queda (mostra a execução atual; o 134 está no log do dockerd).
- `tail -80` no script de diagnóstico cortou a queda.
- `ssh -t ... 'sudo bash -s' < script` não funciona; usar `scp` + `ssh -t ... sudo bash`.
- SDK do n8n rejeita `.map/.forEach` na construção; `sendBody` do HTTP não aceita expressão.

## Current state
Produção em `f11752a1`. Nenhuma foto real processada nela até o checkpoint.

## Open questions
- Lote real na `f11752a1` grava tudo na planilha da escola? (não testado)

## Next steps
1. Conferir as primeiras execuções reais e a planilha (linha no topo, data, ✅ = linha).
2. Lote real de ~10 fotos conferido na planilha; se ok, derrubar "uma foto por vez".
3. Decidir folga de memória do n8n (`CTX-PLN-20261215-n8n-memory-headroom`) e o webhook sem base64.

## Files or artifacts affected
`backups/n8n/IV-Inventario_f11752a1_2026-12-15.json`. `diag.txt`/`diag2.txt` na raiz do projeto: saída do diagnóstico, **não versionar**.

## Context records created or updated
Criados: `CTX-EXP-20261215-concurrent-write-methods`, `CTX-DEC-20261215-insert-at-top`, `CTX-PLN-20261215-n8n-memory-headroom`.
Atualizados: `CTX-FCT-20261215-sheets-append-race`, `CTX-PLN-20261215-fix-concurrent-append` (completed), `CTX-DEC-20261214-interim-batch-limit`, `CTX-RSK-20261214-batch-photo-loss`, `CTX-FCT-20261214-inventory-workflow`, `CTX-FCT-20261214-reaction-emojis`, `CTX-FCT-20261214-test-coverage`, `CTX-FCT-20261214-safe-test-procedure`, `CTX-FCT-20261214-drive-sheets-structure`, `CTX-FCT-20261214-n8n-crash-20261214`, `CTX-ASM-20261214-crash-memory-pressure`, `CTX-QUE-20261214-crash-root-cause`, `CTX-QUE-20261214-deployment-method`, `CTX-PLN-20261214-diagnose-crash`, `CTX-FCT-20261214-n8n-hosting`, `CTX-QUE-20261215-router-ignored-messages`, `CTX-PLN-20261214-resend-failed-photos` (cancelled), `CTX-RSK-20261215-no-workflow-rollback`, `CTX-PLN-20261214-throughput-roadmap`, índices e MAP.
