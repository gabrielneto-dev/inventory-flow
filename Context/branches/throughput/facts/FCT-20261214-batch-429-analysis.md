---
id: CTX-FCT-20261214-batch-429-analysis
type: fact
title: Lotes de ~22 fotos simultâneas estouram cota (429) no Sheets e no Gemini
branch: throughput
tags: [rate-limit, google-sheets, gemini, execution]
status: active
confidence: verified
created_at: 2026-12-14
updated_at: 2026-12-14
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-sheets-read-quota, CTX-FCT-20261214-router-architecture, CTX-PLN-20261214-resend-failed-photos]
valid_from: 2026-12-13
---

# Lotes grandes → 429

## Evidência (execuções 610 a 652 do IV - Inventário)
- 15 ✅, 1 🔄, 6 ⚠️.
- Os 6 ⚠️ (execuções 632, 644, 646, 648, 650, 652) foram **todos por cota**, não pela foto.

## Causa
Cada foto vira execução paralela (`waitForSubWorkflow:false` no Roteador). ~22 execuções simultâneas excedem:
- Google Sheets: 60 leituras/min por usuário (projeto 658082523018);
- Gemini: 429 (limite exato não registrado).

## Onde exatamente falha (verificado em 14/12 nas exec. 632, 646, 652)
- **`Buscar Existencia`** (Google Sheets, leitura): 429 `Read requests per minute per user`, limite 60/min, janela de 1 min (exec. 632, 652). O nó não tem retry e segue com `continueRegularOutput` → `Message reaction` vira ⚠️.
- **`Analisar imagem`** (Gemini `gemini-3.5-flash-lite`): 429 "too many requests" após ~17 s de tentativas internas (exec. 646) → saída de erro → ⚠️.
- `Inserir na Planilha` tem retry padrão (3 tentativas, ~1 s): inútil contra cota por minuto.
- Estimativa (inferência): cada foto gasta ~2–3 leituras do Sheets (busca de duplicado + leitura de cabeçalho do append), então ~20 fotos em menos de 1 min já batem 60.
- Buscas no Drive não falharam (cota do Drive é bem maior).

## Consequência
Sem fila nem retry, lotes grandes perdem fotos com ⚠️ e o técnico precisa reenviar.
