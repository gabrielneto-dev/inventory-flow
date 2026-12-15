---
id: CTX-FCT-20261214-inventory-workflow
type: fact
title: IV - Inventário (processamento da foto)
branch: workflows
tags: [n8n, workflow, serial-number, gemini, google-sheets, google-drive, reactions]
status: active
confidence: high
created_at: 2026-12-14
updated_at: 2026-12-15
source_ids: [CTX-SRC-20261214-handoff-iv]
related: [CTX-FCT-20261215-production-results-daee5a4d, CTX-RSK-20261215-no-workflow-rollback, CTX-FCT-20261214-reaction-emojis, CTX-FCT-20261214-drive-sheets-structure, CTX-EXP-20261214-manual-photo-queue]
valid_from: 2026-12-14
revisit_at: null
---

# IV - Inventário

- Id `ZPSEPiNXGXbLJ2FJ`, 63 nós.
- Versão publicada (produção): `daee5a4d-476f-4d46-9343-9b9f08c783ea` (publicada em 14/12 ~08:03 BRT, 63 nós): ⏳ na chegada + nova tentativa em 429 + foto com ou sem base64. Rascunho = publicada.
- Conferida em 15/12 ~09:46 BRT: continua sendo a publicada e a única do histórico.
- **Não há versão anterior para reverter**: `0fbc39b8` e `eedce2b8` foram apagadas pelo n8n (`CTX-RSK-20261215-no-workflow-rollback`). Cópia da atual: `backups/n8n/IV-Inventario_daee5a4d_2026-12-14.json`.

## Etapas
1. Filter da mensagem de imagem.
2. "Digitando": `sendPresence` de 12 s, disparado a partir do Filter (o usuário relatou que não aparece no WhatsApp — `CTX-QUE-20261214-typing-presence-not-visible`).
3. Lê escola/inventário atuais; se não houver escola ativa hoje → aviso e 🏫.
4. Gemini extrai o serial.
5. Valida tamanho do serial (❌ se errado), JSON/legibilidade (📷).
6. Busca existência na planilha da escola (🔄 se duplicado).
7. Insere na planilha (✅, ou 👀 se precisa revisão).
8. Salva a foto em `INVENTÁRIO N / IMAGENS / DISPOSITIVOS` no Drive.
9. Erros de sistema/Drive/Sheets/base64 → ⚠️; pasta/planilha não encontrada → 📂.

## Reação ⏳ (desde `daee5a4d`)
- `Filter` → `Reagir Recebido` (HTTP sendReaction "⏳", timeout 5 s, erro não interrompe). Posicionado acima de `Digitando` para executar primeiro (ordem v1); a reação final substitui o ⏳. Se o servidor cair, as fotos perdidas ficam com ⏳.

## Nova tentativa em erro de cota (desde `2fca7eb0`/`daee5a4d`)
- `Analisar imagem` (erro) → `Cota no Gemini?` → `Esperar Gemini` (20–60 s aleatórios) → `DADOS` → `Convert to File` → `Analisar imagem`.
- `Buscar Existencia` (erro vem na saída normal) → `Cota na Leitura?` → `Esperar Leitura` → `Formato Planilha` → `Buscar Existencia`; sem erro de cota → `Message reaction` como antes.
- `Inserir na Planilha` (erro) → `Cota na Gravação?` → `Esperar Gravação` → `Message reaction` → `Validar Existencia` → `Inserir na Planilha` (refaz a checagem de duplicado).
- Os IFs retentam se o erro casar com `too many requests|429|quota|rate limit|RESOURCE_EXHAUSTED|UNAVAILABLE|503|timeout…` e `$runIndex < 4` (até 5 tentativas no total); senão, ⚠️ como antes.
- Retry embutido de `Analisar imagem` e `Inserir na Planilha` desligado (tentava em 1–5 s e gastava cota). `Buscar Existencia` passou a usar `$('Validador').first()` em vez de `.item`.
- As execuções em espera seguram a foto na memória por até ~1 min por tentativa (Wait < 65 s fica no processo).

## Novidades da `0fbc39b8`
- `Filtro de Base64` passa se houver `data.message.base64` **ou** `data.message.imageMessage`.
- Entre `Planilha Final` e `DADOS`: IF `Base64 no Webhook?` → sim: `DADOS`; não: `Baixar Foto` (HTTP `POST http://evolution-api:8080/chat/getBase64FromMediaMessage/{instance}`, corpo `{message:{key, message}, convertToMp4:false}`, 3 tentativas a cada 2 s, saída de erro → `Emoji Erro` ⚠️).
- `DADOS.base64` = base64 do webhook, se houver; senão, o do `Baixar Foto`.

Nós de Sheets citados: "Buscar Existencia", "Inserir na Planilha". Nós com base64 grande: Webhook, Convert to File, DADOS.
