---
id: CTX-RSK-20261214-batch-photo-loss
type: risk
title: Fotos perdidas em lotes grandes (429 ou queda)
branch: throughput
tags: [rate-limit, crash, inventory]
status: open
created_at: 2026-12-14
updated_at: 2026-12-15
related: [CTX-FCT-20261214-batch-429-analysis, CTX-EXP-20261214-manual-photo-queue]
---

# Perda de fotos em lote

- **Causa**: execuções paralelas sem retry; possível falta de memória.
- **Impacto**: seriais não registrados; técnico pode não perceber (foto sem reação ou com ⚠️ genérico).
- **Probabilidade**: alta em qualquer envio simultâneo: ✅ não garante linha na planilha.
- **Sinais**: ⚠️ em sequência, fotos sem reação, execuções `crashed`, Cloudflare 502.
- **Mitigação atual** (`daee5a4d`): ⏳ na chegada (foto que ficar com ⏳ se perdeu: reenviar); nova tentativa em erro de cota; **uma foto por vez** até corrigir a gravação simultânea (`CTX-FCT-20261215-sheets-append-race`).
- **Mitigação planejada**: `CTX-PLN-20261214-throughput-roadmap`.
