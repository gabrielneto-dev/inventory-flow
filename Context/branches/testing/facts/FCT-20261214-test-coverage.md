---
id: CTX-FCT-20261214-test-coverage
type: fact
title: Cobertura de testes (até 15/12/2026)
branch: testing
tags: [testing]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-15
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261214-safe-test-procedure, CTX-EXP-20261214-manual-photo-queue]
valid_from: 2026-12-14
---

# Cobertura de testes

Resultados com fotos reais da versão atual: `CTX-FCT-20261215-production-results-daee5a4d`.

## Testado
- ✅, 🔄, 📷, ⚠️ (base64 corrompido).
- Criação de planilha para escola nova.
- Salvamento da foto 📷 em `IMAGENS / DISPOSITIVOS` (execução 591).
- Fila manual: 3 execuções simultâneas e um lote real de 11 fotos OK; um lote de 22 coincidiu com a queda (fila removida).

- Rascunho `0fbc39b8` (14/12): caminho com base64 "AAAA" → 📷 (exec. 753); caminho sem base64 com mensagem falsa → `Baixar Foto` erro 400 → ⚠️ (exec. 755). Publicada: "AAAA" em produção → 📷 (exec. 757).
- Rascunho `2fca7eb0` (nova tentativa em 429): regressão OK — "AAAA" → 📷 (exec. 759) e sem base64 falso → ⚠️ (exec. 761).
- Rascunho `daee5a4d`: ⏳ enviado primeiro (executionIndex 3) e substituído por 📷 12 s depois (exec. 763). Publicada `daee5a4d`: idem em produção (exec. 765).

## NÃO testado
- **Nova tentativa do Sheets** (leitura e gravação): não disparou em produção até 15/12. A do Gemini está comprovada (4 fotos).
- Lote real com mais de 10 fotos na `daee5a4d`.
- **Download real** de uma foto pelo `getBase64FromMediaMessage` com a mensagem vinda do webhook (se `mediaKey` sobrevive ao JSON).
- ✅ / 👀 / ❌ salvando foto com imagem real (mesmo caminho de código do 📷).
- Texto do aviso "sem escola ativa" (🏫) ponta a ponta.
- "Digitando" visível no WhatsApp (usuário relatou que não aparece).
- Lote real grande sob limite de concorrência nativo.
- Trigger do IV - Config Grupos disparando na edição da aba "Grupos".
