---
id: CTX-FCT-20261214-reaction-emojis
type: fact
title: Código de emojis de reação
branch: workflows
tags: [reactions, whatsapp]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-15
source_ids: [CTX-SRC-20261214-handoff-iv]
---

# Emojis de reação

| Emoji | Significado |
|---|---|
| ⏳ | Recebida, em processamento (desde `daee5a4d`). Se ficar, a foto se perdeu: reenviar |
| ✅ | Serial inserido (desde `f11752a1`, também quando a gravação deu erro mas a reconferência achou a linha desta foto) |
| 🔄 | Duplicado (serial já estava na planilha antes desta foto) |
| 👀 | Inserido, revisar |
| 📷 | Ilegível / JSON inválido do Gemini |
| ❌ | Tamanho de serial errado |
| ⚠️ | Erro de sistema: Drive, Sheets, cota (429), base64 corrompido |
| 🏫 | Sem escola ativa hoje |
| 📂 | Pasta do inventário ou planilha da escola não encontrada |

Limitação conhecida: ⚠️ não distingue cota de outros erros para o técnico (plano: `CTX-PLN-20261214-throughput-roadmap`, passo 4).
