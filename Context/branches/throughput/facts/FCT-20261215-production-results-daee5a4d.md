---
id: CTX-FCT-20261215-production-results-daee5a4d
type: fact
title: Resultado real da versão daee5a4d — lote de 10 perdeu 7 linhas; nova tentativa do Gemini comprovada
branch: throughput
tags: [rate-limit, execution, gemini, inventory]
status: active
confidence: verified
created_at: 2026-12-15
updated_at: 2026-12-15
related: [CTX-PLN-20261214-throughput-roadmap, CTX-FCT-20261214-batch-429-analysis, CTX-FCT-20261214-inventory-workflow]
valid_from: 2026-12-14
---

# Produção com a `daee5a4d` (14/12 08:03 a 15/12 08:19 BRT)

Fonte: lista e dados de execuções do n8n, lidos em 15/12 ~09:46 BRT.

## Fatos
- ~129 execuções do IV - Inventário (contagem manual), **nenhuma** `crashed` nem `error`.
- **Lote de 10 fotos** em 6 s (14/12 08:22:20 BRT, exec. 767 a 785): 9 ✅ e 1 ❌ (773, tamanho de serial errado). Cada uma levou 16 a 24 s, sem nenhuma nova tentativa. **Mas só 2 dos 9 ✅ ficaram na planilha** (`CTX-FCT-20261215-sheets-append-race`).
- **Nova tentativa do Gemini funcionou** em 4 fotos (886, 981, 1011, 1116): o Gemini respondeu "Service unavailable", a execução esperou, tentou 1 vez e terminou em ✅ (55 a 75 s no total). Na versão anterior seriam ⚠️, salvo se o retry embutido resolvesse.

## Não comprovado
- Laços do Sheets (`Cota na Leitura?`, `Cota na Gravação?`): não dispararam. Inferência pela duração: uma nova tentativa soma pelo menos 20 s, e só essas 4 execuções passaram de 30 s.
- Lotes acima de 10 fotos simultâneas nesta versão. O resto do uso foi quase todo de fotos uma a uma.
- Reação final das demais execuções: só foram lidas as 10 do lote e as 4 longas. `success` no n8n não garante ✅.
