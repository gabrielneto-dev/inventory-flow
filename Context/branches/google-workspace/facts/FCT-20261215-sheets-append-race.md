---
id: CTX-FCT-20261215-sheets-append-race
type: fact
title: ✅ sem linha na planilha — gravações simultâneas escrevem na mesma linha
branch: google-workspace
tags: [google-sheets, inventory, execution]
status: active
confidence: verified
created_at: 2026-12-15
updated_at: 2026-12-15
related: [CTX-PLN-20261215-fix-concurrent-append, CTX-FCT-20261214-inventory-workflow, CTX-FCT-20261215-production-results-daee5a4d, CTX-PLN-20261214-throughput-roadmap]
valid_from: 2026-12-13
---

# Perda silenciosa de linhas em lote

## Fato
- Lote de 10 fotos, 14/12 08:22 BRT (exec. 767–785): 9 ✅, mas só **2** seriais na planilha 27224 (`09X09QBTB06107F`, `09X09QBW101799Y`). 7 perdidos.
- Lote de 22 fotos, 13/12 23:47 BRT (exec. 610–652): 15 ✅, mas só **6** linhas na planilha 27133.
- A foto é salva no Drive mesmo quando a linha se perde. O técnico vê ✅.
- Uso real (fotos uma a uma, 14 e 15/12): escolas 27248 (29), 27212 (19) e 27285 (65) têm todos os seriais das fotos salvas na planilha. **Nenhuma perda.**

## Causa (código do n8n, branch master, `append.operation.ts`)
`Inserir na Planilha` usa `append` com `options: {}`. Sem `useAppend`, o nó lê a planilha, calcula `lastRow = linhas + 1` e grava nessa posição fixa. Execuções simultâneas calculam a mesma linha e uma sobrescreve a outra.

## Correção proposta (não feita)
Adiada pelo usuário em 15/12; passos em `CTX-PLN-20261215-fix-concurrent-append`.
Ligar a opção `useAppend` ("Minimize API Calls") no nó: usa o acréscimo da API do Sheets e também gasta menos leituras. **Testar antes** numa cópia: se o modelo tiver fórmulas pré-preenchidas até o fim, o acréscimo pode cair longe da última linha preenchida, e a segurança com gravações simultâneas precisa ser medida.

## Como conferir perdas
Comparar os seriais nos nomes das fotos (Drive, `<CIE> - <serial> - <data>`) com a coluna NÚMERO DE SÉRIE.
